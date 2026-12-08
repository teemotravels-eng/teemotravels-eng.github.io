"""Cache official public advisory excerpts; retain the previous good snapshot on error."""
import datetime,email.utils,html.parser,json,pathlib,re,sys,urllib.request,xml.etree.ElementTree as ET
SOURCE='https://travel.state.gov/_res/rss/TAsTWs.xml'
class Blocks(html.parser.HTMLParser):
 def __init__(self):super().__init__();self.blocks=[];self.stack=[];self.preamble=[];self.started=False;self.listdepth=0
 def handle_starttag(self,t,a):
  if t in {'p','li','h2','h3','h4'}:
   self.started=True;self.stack.append([t,[],self.listdepth])
  if t in {'ul','ol'}:self.listdepth+=1
 def handle_data(self,d):
  if self.stack:
   for b in self.stack:b[1].append(d)
  elif not self.started:self.preamble.append(d)
 def handle_endtag(self,t):
  if t in {'ul','ol'}:self.listdepth=max(0,self.listdepth-1)
  if self.stack and self.stack[-1][0]==t:
   tag,parts,depth=self.stack.pop();txt=re.sub(r'\s+',' ',' '.join(parts)).strip()
   if txt and not self.stack:self.blocks.append({'tag':tag,'text':txt,'depth':depth})
def parse(raw):
 tree=ET.fromstring(raw);out=[]
 for item in tree.findall('.//item'):
  title=item.findtext('title') or '';url=item.findtext('link') or '';iso=re.search(r'destination\.([a-z]{3})\.html',url)
  if not iso:continue
  p=Blocks();p.feed(item.findtext('description') or '')
  lead=[];details=[];body=False
  for b in p.blocks:
   if b['tag']=='p' and not body and len(lead)<2:lead.append(b['text'])
   else:body=True
   if body and b['tag']=='li' and len(details)<12:details.append(b['text'])
   if body and b['tag'] in {'h2','h3','h4'} and details:break
  prefix=re.sub(r'\s+',' ',' '.join(p.preamble)).strip()
  summary=' '.join(([prefix] if prefix else [])+lead)
  summary=re.sub(r'\s+([,.])',r'\1',summary)
  match=re.search(r'Level\s+([1-4])',title,re.I)
  stamp=item.findtext('pubDate')
  try:stamp=email.utils.parsedate_to_datetime(stamp).isoformat()
  except (ValueError,TypeError):pass
  out.append({'iso3':iso[1].upper(),'title':title,'level':int(match[1]) if match else None,'url':url,'date':stamp,'summary':summary,'details':details})
 if len(out)<180 or len({x['iso3'] for x in out})!=len(out):raise ValueError('Incomplete or duplicate advisory feed')
 return {'source':SOURCE,'fetchedAt':datetime.datetime.now(datetime.timezone.utc).isoformat(),'refresh':'Daily scheduled retrieval; written advisory issue dates are shown separately.','advisories':out}
def main():
 root=pathlib.Path(__file__).resolve().parent
 target=root/'site/assets/written-advisories.json' if (root/'site').exists() else root.parent/'assets/travel-tools/written-advisories.json'
 try:
  if '--local' in sys.argv:raw=(root/'sources/advisory-rss.txt').read_bytes()
  else:
   req=urllib.request.Request(SOURCE,headers={'User-Agent':'Mozilla/5.0 BasicallyLocalsNow official travel advisory cache (+https://basicallylocalsnow.com/)'})
   with urllib.request.urlopen(req,timeout=35) as r:raw=r.read(3_000_001)
   if len(raw)>3_000_000:raise ValueError('Unexpected feed size')
  out=parse(raw);target.write_text(json.dumps(out,ensure_ascii=False,separators=(',',':')),encoding='utf-8');print('Saved',len(out['advisories']),'official written advisories')
 except Exception as e:
  print('Written advisory refresh failed; previous good snapshot retained:',str(e))
  if not target.exists():raise
if __name__=='__main__':main()
