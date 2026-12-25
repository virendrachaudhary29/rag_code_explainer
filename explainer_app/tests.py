from unittest.mock import patch
from django.contrib.auth import get_user_model
from django.test import SimpleTestCase, override_settings
from rest_framework.test import APITestCase
from explainer_app.models import Repository, CodeChunk
from explainer_app.utils.github_fetcher import parse_github_url, is_code_file
from explainer_app.utils.code_parser import extract_code_chunks
from explainer_app.utils.vector_store import store_code_chunks, retrieve_relevant_chunks

User = get_user_model()


class ParserTests(SimpleTestCase):
    def test_python_ast_line_attribution_and_module_level_code(self):
        source='import os\n\ndef hello():\n    return 1\n'
        chunks=extract_code_chunks(content=source,filename='app.py')
        self.assertTrue(any('import os' in c['content'] for c in chunks))
        self.assertTrue(any(c['start_line']==3 and 'def hello' in c['content'] for c in chunks))
        self.assertEqual(chunks,extract_code_chunks(content=source,filename='app.py'))

    def test_reject_forged_github_urls_and_sensitive_paths(self):
        for url in ['https://evil.com/github.com/a/b','https://github.com.evil.com/a/b',
                    'https://github.com/a/b/tree/main','https://github.com/a/../',
                    'https://github.com/a/b?x=y','http://github.com/a/b']:
            with self.assertRaises(ValueError):
                parse_github_url(url)
        self.assertEqual(parse_github_url('https://github.com/Owner/Repo.git'),('owner','repo'))
        for name in ['.env','config/private_key.py','../views.py','node_modules/script.js','a/../b.py']:
            self.assertFalse(is_code_file(name))
        self.assertTrue(is_code_file('backend/views.py'))


@override_settings(VECTOR_BACKEND='database',GEMINI_API_KEY='test-key',ALLOW_FILE_UPLOADS=False)
class ScopeTests(APITestCase):
    def setUp(self):
        self.one=User.objects.create_user(username='one',password='StrongTest123456!')
        self.two=User.objects.create_user(username='two',password='StrongTest123456!')
        self.repo=Repository.objects.create(user=self.one,owner='demo',name='repo',url='https://github.com/demo/repo',indexed=True)
        self.other=Repository.objects.create(user=self.two,owner='demo',name='repo',url='https://github.com/demo/repo',indexed=True)

    def test_anonymous_users_cannot_read_repository_or_ask(self):
        self.assertEqual(self.client.get('/api/explainer/repos/').status_code,401)
        self.assertEqual(self.client.post('/api/explainer/qa/',{'question':'hello','repo_id':self.repo.pk}).status_code,401)

    def test_repository_listing_is_isolated(self):
        self.client.force_authenticate(self.one)
        self.assertEqual([x['id'] for x in self.client.get('/api/explainer/repos/').data],[self.repo.pk])

    def test_cross_user_access_blocked(self):
        self.client.force_authenticate(self.one)
        for url,method,data in [
            ('/api/explainer/github/file/',self.client.get,{'repo_id':self.other.pk,'path':'app.py'}),
            ('/api/explainer/github/index/',self.client.post,{'repo_id':self.other.pk}),
            ('/api/explainer/qa/',self.client.post,{'repo_id':self.other.pk,'question':'what is this?'})]:
            self.assertEqual(method(url,data).status_code,404)

    @patch('explainer_app.utils.vector_store.embed_texts')
    def test_vectors_retrieved_by_repository_scope_and_replace_index(self,mock_embed):
        mock_embed.side_effect=lambda texts,**kwargs:[[1.0,0.0] for _ in texts]
        a=extract_code_chunks(content='def only_one():\n    return 1',filename='a.py')
        b=extract_code_chunks(content='def only_two():\n    return 2',filename='b.py')
        store_code_chunks(a,'scope-one')
        store_code_chunks(b,'scope-two')
        self.assertTrue(all(c['filename']=='a.py' for c in retrieve_relevant_chunks('one','scope-one')))
        store_code_chunks(b,'scope-one')
        self.assertTrue(all(c['filename']=='b.py' for c in retrieve_relevant_chunks('two','scope-one')))
        self.assertEqual(CodeChunk.objects.count(),2)

    @patch('explainer_app.views.retrieve_relevant_chunks')
    @patch('explainer_app.views.get_gemini_answer')
    def test_qa_returns_sources_and_exact_scope(self,generate,retrieve):
        self.client.force_authenticate(self.one)
        retrieve.return_value=[{'filename':'views.py','content':'def hello(): pass','start_line':1,'end_line':1}]
        generate.return_value='The view is defined in [1].'
        response=self.client.post('/api/explainer/qa/',{'repo_id':self.repo.pk,'question':'What is hello?'})
        self.assertEqual(response.status_code,200)
        retrieve.assert_called_once_with('What is hello?',f'user-{self.one.pk}-repo-{self.repo.pk}')
        self.assertEqual(response.data['sources'][0]['filename'],'views.py')

    def test_public_upload_is_disabled(self):
        self.client.force_authenticate(self.one)
        self.assertEqual(self.client.post('/api/explainer/files/upload/',{}).status_code,403)
