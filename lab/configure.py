import yaml,secrets
load=lambda p:yaml.safe_load(open(p))
a=load('docker-compose.yaml')
b=load('base.yaml')['services']
v={}
for n in ('postgres','kafka','redis','clickhouse','openmeter','sink-worker','billing-worker','balance-worker'):
 x=b.get(n,a['services'][n])
 x.pop('pull_policy',None);x.pop('ports',None)
 x['restart']='unless-stopped'
 if n=='openmeter':x['ports']=['127.0.0.1:18503:8888']
 if n=='kafka':x['environment']['KAFKA_HEAP_OPTS']='-Xmx384m -Xms128m'
 if n=='clickhouse':x['environment']['CLICKHOUSE_PASSWORD']='default'
 v[n]=x
a['services']=v
yaml.safe_dump(a,open('meter.yaml','w'))
from pathlib import Path
p=Path('meter.yaml')
p.write_text(p.read_text().replace('./config.yaml:', './meter-config.yaml:'))
c=load('config.yaml')
c={k:c[k] for k in ['aggregation','sink','ingest','postgres','credits']}
c['meters']=[dict(slug='omega_requests',eventType='omega.ai.request.v1',aggregation='SUM',valueProperty='$.requests',groupBy={'model':'$.model'})]
yaml.safe_dump(c,open('meter-config.yaml','w'))
