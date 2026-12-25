/* Original, bundled demo code. No network requests, keys, or personal data. */
export const demoFiles = {
  'README.md': '# TaskFlow\nA tiny task API used to demonstrate CodeLens.\n\n- API routes validate task requests.\n- The service handles domain rules.\n- The repository stores tasks in memory.\n',
  'app/routes.py': 'from flask import Blueprint, request, jsonify\nfrom app.service import TaskService\n\napi = Blueprint("tasks", __name__)\nservice = TaskService()\n\n@api.post("/tasks")\ndef create_task():\n    payload = request.get_json(silent=True) or {}\n    title = payload.get("title", "").strip()\n    if not title:\n        return jsonify({"error": "Title required"}), 400\n    task = service.create(title)\n    return jsonify(task), 201\n\n@api.get("/tasks")\ndef list_tasks():\n    return jsonify(service.list_all())\n',
  'app/service.py': 'from app.repository import TaskRepository\n\nclass TaskService:\n    def __init__(self):\n        self.repository = TaskRepository()\n\n    def create(self, title):\n        if len(title) > 120:\n            raise ValueError("Title exceeds limit")\n        return self.repository.add(title)\n\n    def list_all(self):\n        return self.repository.all()\n',
  'app/repository.py': 'from uuid import uuid4\n\nclass TaskRepository:\n    def __init__(self):\n        self.tasks = []\n\n    def add(self, title):\n        task = {"id": str(uuid4()), "title": title, "done": False}\n        self.tasks.append(task)\n        return task\n\n    def all(self):\n        return list(self.tasks)\n',
  'tests/test_service.py': 'from app.service import TaskService\n\ndef test_create_task():\n    service = TaskService()\n    task = service.create("Write documentation")\n    assert task["title"] == "Write documentation"\n    assert task["done"] is False\n    assert len(service.list_all()) == 1\n',
};
export const demoRepo = { id:'sample', owner:'codelens', name:'taskflow-demo', branch:'main', indexed:true, demo:true };
export const demoTree = Object.keys(demoFiles).map(path=>({path,type:'file',size:demoFiles[path].length}));
export const sampleQuestions = ['How does a task get created?', 'Where are tasks stored?', 'How are titles validated?'];
const words = text=>text.toLowerCase().match(/[a-z][a-z0-9_]{2,}/g)||[];
const stop = new Set(['how','does','what','where','the','are','and','for','this','that','get','code','with','which','can','you']);
export function retrieveDemo(question) {
  const tokens = [...new Set(words(question).filter(x=>!stop.has(x)))];
  const base = Object.entries(demoFiles).filter(([name])=>name.endsWith('.py')).map(([filename,source])=>{
    const terms=words(filename+' '+source);
    const points=tokens.reduce((count,t)=>count+terms.filter(w=>w===t||w.startsWith(t)||t.startsWith(w)).length,0);
    return {filename,content:source.trim(),start_line:1,end_line:source.trim().split('\n').length,points};
  }).sort((a,b)=>b.points-a.points);
  const sources=base.filter(x=>x.points>0).slice(0,3);
  return { answer:sources.length
    ? 'The sample retrieval found these relevant files. Open the citations to inspect the actual code. This offline walkthrough retrieves snippets; it does not generate a live Gemini answer.'
    : 'No matching source in the bundled sample. Try a question about task creation, validation, storage, or tests.',
    sources };
}
