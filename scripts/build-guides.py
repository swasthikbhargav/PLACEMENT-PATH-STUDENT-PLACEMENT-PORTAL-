import json,os
from reportlab.platypus import SimpleDocTemplate,Paragraph,Spacer,Preformatted,PageBreak,KeepTogether,Table,TableStyle
from reportlab.lib.styles import getSampleStyleSheet,ParagraphStyle
from reportlab.lib.colors import HexColor
from reportlab.lib.enums import TA_LEFT
from reportlab.lib.pagesizes import A4
from reportlab.pdfbase import pdfmetrics
from reportlab.pdfbase.ttfonts import TTFont
pdfmetrics.registerFont(TTFont("GuideSans", "/usr/share/fonts/truetype/dejavu/DejaVuSans.ttf"))
pdfmetrics.registerFont(TTFont("GuideBold", "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf"))
pdfmetrics.registerFont(TTFont("GuideMono", "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"))
from reportlab.graphics.shapes import Drawing,Rect,Line,String,Polygon
import textwrap
def concept_diagram(labels):
 drawing=Drawing(490,112)
 for i,label in enumerate(labels):
  x=i*165
  drawing.add(Rect(x,15,145,78,rx=10,ry=10,fillColor=HexColor('#7045b5' if i==1 else '#f2ecfb'),strokeColor=HexColor('#b99bdc')))
  lines=textwrap.wrap(label,24)
  for j,line in enumerate(lines):drawing.add(String(x+72.5,56+(len(lines)-1)*6-j*12,line,textAnchor='middle',fontName='GuideSans',fontSize=9,fillColor=HexColor('#ffffff' if i==1 else '#352347')))
  if i<2:
   drawing.add(Line(x+148,54,x+160,54,strokeColor=HexColor('#7045b5')))
   drawing.add(Polygon([x+160,54,x+155,57,x+155,51],fillColor=HexColor('#7045b5'),strokeColor=HexColor('#7045b5')))
 return drawing
from xml.sax.saxutils import escape
styles=getSampleStyleSheet();styles['Heading4'].fontName='GuideBold';styles['Heading2'].fontName='GuideBold';styles.add(ParagraphStyle(name='BrandTitle',fontName='GuideBold',fontSize=30,leading=37,textColor=HexColor('#59369a'),spaceAfter=22));styles.add(ParagraphStyle(name='Chapter',fontName='GuideBold',fontSize=17,leading=23,textColor=HexColor('#59369a'),spaceBefore=18,spaceAfter=14));styles.add(ParagraphStyle(name='Copy',fontName='GuideSans',fontSize=10.5,leading=17,spaceAfter=12,textColor=HexColor('#352c43')));styles.add(ParagraphStyle(name='CodeBlock',fontName='GuideMono',fontSize=8.2,leading=12,backColor=HexColor('#f0eaf9'),borderPadding=10,spaceBefore=8,spaceAfter=16))
def clean(t):
 return t.replace('→',' -> ').replace('↘',' -> ').replace('×',' x ').replace('ⁿ','^n').replace('²','^2').replace('–','-').replace('—','-').replace('’',"'").replace('‘',"'").replace('“','"').replace('”','"').replace('≥','>=').replace('≤','<=')
def footer(c,doc):
 c.setStrokeColor(HexColor('#d9cdeb'));c.line(48,43,A4[0]-48,43);c.setFont('GuideSans',8);c.setFillColor(HexColor('#655974'));c.drawString(48,29,'PLACEMENTPATH  /  PRACTICAL PREPARATION');c.drawRightString(A4[0]-48,29,str(doc.page))
for book in json.load(open('scripts/handbook-content.json')):
 story=[Spacer(1,80),Paragraph('PLACEMENTPATH / STUDY SERIES',styles['Heading4']),Spacer(1,25),Paragraph(escape(clean(book['title'])),styles['BrandTitle']),Paragraph(book['subtitle'],styles['Copy']),Spacer(1,30),Paragraph('Learn the idea. Connect the example. Practice with confidence.',styles['Heading2']),Spacer(1,30),Paragraph('Original learning material. Company references elsewhere in the portal are practice groupings, not verified past papers. Practice formats depend on the subject: DSA coding, SQL queries and MCQs, and option-based questions for other subjects.',styles['Copy']),PageBreak(),Paragraph('Inside this handbook',styles['Chapter'])]
 index_style=ParagraphStyle(name='Index',fontName='GuideSans',fontSize=8.5,leading=12,textColor=HexColor('#352c43'))
 labels=[Paragraph(f"{i+1:02d}  {escape(clean(s['title']))}",index_style) for i,s in enumerate(book['sections'])]
 half=(len(labels)+1)//2
 rows=[[labels[i],labels[i+half] if i+half<len(labels) else ''] for i in range(half)]
 toc=Table(rows,colWidths=[245,245]);toc.setStyle(TableStyle([('VALIGN',(0,0),(-1,-1),'TOP'),('BOTTOMPADDING',(0,0),(-1,-1),7)]));story.append(toc)
 story.append(PageBreak())
 for i,s in enumerate(book['sections']):
  section_start=len(story)
  story.append(Paragraph(f"{i+1:02d} / {escape(clean(s['title']))}",styles['Chapter']))
  for paragraph in clean(s['text']).split('\n\n'):story.append(Paragraph(escape(paragraph).replace('\n','<br/>'),styles['Copy']))
  if s.get('diagram'):story.append(concept_diagram(s['diagram']))
  if s.get('code'):
   import textwrap
   code='\n'.join('\n'.join(textwrap.wrap(line,85,replace_whitespace=False,drop_whitespace=False)) if len(line)>85 else line for line in clean(s['code']).splitlines())
   story.append(Preformatted(code,styles['CodeBlock']))
  story.append(Spacer(1,8))
  if s.get('diagram'):
   group=story[section_start:]
   del story[section_start:]
   story.append(KeepTogether(group))
 path='public/guides/'+book['domain']+'-handbook.pdf';SimpleDocTemplate(path,pagesize=A4,rightMargin=48,leftMargin=48,topMargin=50,bottomMargin=58,title=book['title'],author='PlacementPath').build(story,onFirstPage=footer,onLaterPages=footer)
 print(path)
