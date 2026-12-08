import os, sys
sys.path.insert(0, os.path.expanduser("~/.claude/bin"))
from getkey import getkey
import boto3
s3 = boto3.client("s3", endpoint_url=getkey("R2_ENDPOINT"), aws_access_key_id=getkey("R2_ACCESS_KEY_ID"),
                  aws_secret_access_key=getkey("R2_SECRET_ACCESS_KEY"), region_name="auto")
B = getkey("R2_BUCKET")
cmd = sys.argv[1]
if cmd == "ls":
    p = s3.get_paginator("list_objects_v2")
    for page in p.paginate(Bucket=B, Prefix=sys.argv[2]):
        for o in page.get("Contents", []):
            print(o["Size"], o["Key"])
elif cmd == "get":
    prefix, dest = sys.argv[2], sys.argv[3]
    p = s3.get_paginator("list_objects_v2")
    for page in p.paginate(Bucket=B, Prefix=prefix):
        for o in page.get("Contents", []):
            rel = o["Key"][len(prefix):].lstrip("/")
            out = os.path.join(dest, rel)
            os.makedirs(os.path.dirname(out) or ".", exist_ok=True)
            if os.path.exists(out) and os.path.getsize(out) == o["Size"]: continue
            s3.download_file(B, o["Key"], out)
    print("done")
