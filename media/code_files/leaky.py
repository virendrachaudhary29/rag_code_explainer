def leaky_bucket(packets, bucket_size, output_rate):
    bucket = 0
    for packet in packets:
        if packet + bucket > bucket_size:
            print("Packet dropped!")
        else:
            bucket += packet
            print(f"Bucket size: {bucket}")
        bucket = max(bucket - output_rate, 0)

leaky_bucket([5, 7, 10], 15, 3) # type: ignore