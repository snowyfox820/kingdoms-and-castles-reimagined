import json,hashlib,os
try:
 m=json.load(open('assets/v021/metadata.json'));ready=m.get('generator_sha256')==hashlib.sha256(open('tools/build_assets_v021.py','rb').read()).hexdigest()
except (FileNotFoundError,ValueError):ready=False
with open(os.environ['GITHUB_OUTPUT'],'a')as f:f.write('build='+str(not ready).lower()+'\n')
