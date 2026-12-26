import boto3
import os

def s3_upload_file(file, bucket_name, object_name):
    try:
        s3_client =  boto3.client(
                's3',
                aws_access_key_id=os.getenv('AWS_ACCESS_KEY_ID'),
                aws_secret_access_key=os.getenv('AWS_SECRET_ACCESS_KEY'),
                region_name=os.getenv('AWS_REGION')
            )
        print( s3_client.upload_fileobj)
        s3_client.upload_fileobj(file, bucket_name, object_name)
        return True
    except Exception as e:
        print(f"Error uploading file to S3: {e}")
        return False