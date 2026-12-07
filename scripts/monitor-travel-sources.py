"""Detect source availability/content changes; never mark legal requirements verified."""
import concurrent.futures,datetime,hashlib,html.parser,ipaddress,json,pathlib,re,socket,sys,urllib.error,urllib.parse,urllib.request
ROOT=pathlib.Path(__file__).resolve().parent
ASSETS=(ROOT.parent/'assets/travel-tools') if (ROOT.parent/'assets/travel-tools/dog-destinations.json').exists() else ROOT/'site/assets'
DATA=json.loads((ASSETS/'dog-destinations.json').read_text(encoding='utf-8'))
BASELINE=ASSETS/'source-baselines.json';HEALTH=ASSETS/'source-health.json'
old=json.loads(BASELINE.read_text(encoding='utf-8')) if BASELINE.exists() else {'sources':{}}
stamp=datetime.datetime.now(datetime.timezone.utc).isoformat()
uses={}
for c in DATA['destinations']:
    for s in c['sources']+c.get('exit',{}).get('sources',[]):uses.setdefault(s['url'],set()).add(c['id'])
def validate(url):
    p=urllib.parse.urlsplit(url)
    if p.scheme!='https' or not p.hostname or p.port not in (None,443):raise ValueError('Only public HTTPS sources are monitored')
    for row in socket.getaddrinfo(p.hostname,443,type=socket.SOCK_STREAM):
        if not ipaddress.ip_address(row[4][0]).is_global:raise ValueError('Non-public source address')
class Redirect(urllib.request.HTTPRedirectHandler):
    def redirect_request(self,req,fp,code,msg,headers,url):
        validate(url)
        return super().redirect_request(req,fp,code,msg,headers,url)
opener=urllib.request.build_opener(Redirect())
class Text(html.parser.HTMLParser):
    def __init__(self):super().__init__();self.parts=[];self.skip=0
    def handle_starttag(self,t,a):
        if t in ('script','style','noscript'):self.skip+=1
    def handle_endtag(self,t):
        if t in ('script','style','noscript'):self.skip=max(0,self.skip-1)
    def handle_data(self,s):
        if not self.skip:self.parts.append(s)
def check(url):
    try:
        validate(url)
        req=urllib.request.Request(url,headers={'User-Agent':'BasicallyLocalsNow source availability monitor (+https://basicallylocalsnow.com/dog-travel/)'})
        with opener.open(req,timeout=18) as response:
            validate(response.url);raw=response.read(3_000_001)
            if len(raw)>3_000_000:raise ValueError('Source exceeds monitoring size limit; needs manual review')
            if 'html' in response.headers.get('Content-Type',''):
                p=Text();p.feed(raw.decode('utf-8',errors='replace'));raw=re.sub(r'\s+',' ',' '.join(p.parts)).strip().encode()
            digest=hashlib.sha256(raw).hexdigest();saved=old['sources'].get(url)
            return url,{'status':'changed' if saved and saved['hash']!=digest else 'reachable','hash':digest,'finalUrl':response.url,'checkedAt':stamp}
    except Exception as exc:return url,{'status':'unavailable','error':str(exc)[:220],'checkedAt':stamp}
with concurrent.futures.ThreadPoolExecutor(max_workers=6) as pool:checks=dict(pool.map(check,uses))
baselines=old['sources'].copy()
for url,row in checks.items():
    if row.get('hash') and (url not in baselines or '--accept-baseline' in sys.argv):baselines[url]={'hash':row['hash'],'savedAt':stamp}
BASELINE.write_text(json.dumps({'note':'A source fingerprint is not an editorial approval. Baselines are not automatically reset when content changes.','sources':baselines},ensure_ascii=False,separators=(',',':')),encoding='utf-8')
destinations={}
for c in DATA['destinations']:
    urls=[u for u,ids in uses.items() if c['id'] in ids]
    destinations[c['id']]={'editorialReview':c['checked'],'changedSources':sum(checks[u]['status']=='changed' for u in urls),'unavailableSources':sum(checks[u]['status']=='unavailable' for u in urls)}
report={'monitoredAt':stamp,'note':'Automated source reachability and content checks, not confirmation of current entry rules. A changed source needs human review. Bot blocks and outages are not proof of a rule change. Editorial review dates are never updated automatically.','destinations':destinations,'sources':checks}
HEALTH.write_text(json.dumps(report,ensure_ascii=False,separators=(',',':')),encoding='utf-8')
changed=sum(v['status']=='changed' for v in checks.values());unavailable=sum(v['status']=='unavailable' for v in checks.values())
print(json.dumps({'sources':len(checks),'changed':changed,'unavailable':unavailable,'monitoredAt':stamp}))
if '--self-test' in sys.argv:
    raise SystemExit('Run deterministic monitoring tests in the release suite, not against live source changes.')
