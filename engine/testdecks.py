"""Testdecks für die Qualitätsprüfung: jede Vorlage und jeder Klick-Aufbau in jedem Style.

Aufruf (im Projektordner):
  python engine/testdecks.py                 alle 26 Styles
  python engine/testdecks.py neon,swiss      nur diese
Danach: python engine/build.py, python engine/check.py zz-qa-neon, python engine/motion.py zz-qa-neon.
Die Dateien heißen zz-qa-STYLE und landen nicht im Repo (.gitignore)."""
import json,sys,io,base64,os
import zlib,struct
def png(w=320,h=240):
    """Testbild ohne Zusatzpakete: Farbverlauf mit Sonne"""
    rows=b''
    for y in range(h):
        r=bytearray([0])
        for x in range(w):
            sun=(x-w/2)**2+(y-h/2)**2<(h/4)**2
            r+=bytes((230,180,90) if sun else (40+y//2,90+y//3,160-y//4))
        rows+=bytes(r)
    ch=lambda t,d:struct.pack('>I',len(d))+t+d+struct.pack('>I',zlib.crc32(t+d)&0xffffffff)
    return b'\x89PNG\r\n\x1a\n'+ch(b'IHDR',struct.pack('>IIBBBBB',w,h,8,2,0,0,0))+ch(b'IDAT',zlib.compress(rows))+ch(b'IEND',b'')
# Echtes Foto (Poly Haven „Table Mountain 1“, CC0), damit die Bild-Vorlagen und Bild-Looks wie in einem echten Deck aussehen
FOTO=os.path.join(os.path.dirname(os.path.abspath(__file__)),'assets','testfoto.jpg')
IMGDATA,IMGNAME=(open(FOTO,'rb').read(),'foto.jpg') if os.path.exists(FOTO) else (png(),'foto.png')
DD=os.path.join(os.path.dirname(os.path.abspath(__file__)),'decks')
STY=sys.argv[1].split(',') if len(sys.argv)>1 else sorted(f[:-4] for f in os.listdir(os.path.join(os.path.dirname(os.path.abspath(__file__)),'styles')) if f.endswith('.css'));OBJS={'bauhaus':'spinningwheel','blueprint':'multimeter','botanical':'plant','brutalist':'gasmask','chalkboard':'apple','comic':'elephant','datajournal':'earth','deco':'oillamp','dossier':'camera','editorial':'books','kraft':'bottle','luxury':'watch','manuscript':'statue','mono':'circuit','museum':'bust','neon':'gamepad','newspaper':'tv','pastel':'shell','retro70':'ukulele','riso':'megaphone','science':'microscope','space':'earth','sport':'horse','swiss':'register','terminal':'laptop','zen':'vase'}
n=lambda s:{"short":"• "+s,"long":s+" Dazu sage ich noch ein paar Sätze, damit der Sprechtext lang genug ist."}
for i,st in enumerate(STY):
  ob=OBJS.get(st,'bust')  # echte 3D-Modelle aus engine/library (bzw. die echte Erde)
  S=[
   {"layout":"title","title":"Testdeck "+st,"sub":"Alle Vorlagen, alle Übergänge","notes":n("Titel")},
   {"layout":"number","tag":"Zahl","value":{"text":"1.759.540","fx":"roll"},"label":"Quadratkilometer Testfläche","src":"Quelle: Test","notes":n("Zahl")},
   {"layout":"number","tag":"Zahl mit Klicks","value":{"text":"12 %","fx":"roll","v":["12 %","48 %","97 %"]},"label":"Anteil, der wächst","src":"Quelle: Test","notes":[n("a"),n("b"),n("c")]},
   {"layout":"text","title":"Punkte nacheinander","points":["Erster Punkt hier","Zweiter Punkt mit **Akzent**","Dritter Punkt","Vierter Punkt"],"notes":[n("1"),n("2"),n("3"),n("4")]},
   {"layout":"text","title":"Fokus wandert","points":["Alpha Beta","Gamma Delta","Epsilon"],"build":"focus","notes":[n("0"),n("1"),n("2"),n("3")]},
   {"layout":"text","title":"Abhaken","points":["Aufgabe eins","Aufgabe zwei","Aufgabe drei"],"build":"check","notes":[n("1"),n("2"),n("3"),n("4")]},
   {"layout":"text","title":"Nur Fließtext","text":"Ein kurzer Absatz mit **Akzent** und ==Markierung==, der zwei Zeilen füllt und dann endet.","notes":n("Text")},
   {"layout":"big","text":"Ein großer Satz mit **Wirkung**.","notes":n("Groß")},
   {"layout":"quote","quote":"Ein Zitat, das man sich merken kann, weil es kurz ist.","author":"Jemand Bekanntes","notes":n("Zitat")},
   {"layout":"question","question":"Was glaubt ihr, wie viel?","answer":"Mehr als die Hälfte.","notes":[n("Frage"),n("Antwort")]},
   {"layout":"compare","title":"Vorher und nachher","left":{"head":"Vorher","points":["Langsam","Teuer"]},"right":{"head":"Nachher","points":["Schnell","Günstig"]},"notes":[n("a"),n("b"),n("c")]},
   {"layout":"cards","title":"Drei Karten","cards":[{"head":"Eins","text":"Erste Karte kurz"},{"head":"Zwei","text":"Zweite Karte kurz"},{"head":"Drei","text":"Dritte Karte kurz"}],"notes":[n("1"),n("2"),n("3")]},
   {"layout":"cards","title":"Alle Karten sofort","build":"all","cards":[{"head":"A","text":"Karte A"},{"head":"B","text":"Karte B"}],"notes":n("alle")},
   {"layout":"chart","title":"Balken","bars":[{"label":"Libyen","value":[10,48],"hl":True},{"label":"Nigeria","value":[37,37]},{"label":"Algerien","value":[12,12]}],"suf":" Mrd.","src":"Quelle: Test","notes":[n("a"),n("b")]},
   {"layout":"chart","kind":"ring","title":"Ring","value":41,"label":"Anteil am Ganzen","suf":"%","src":"Quelle: Test","notes":n("Ring")},
   {"layout":"chart","kind":"waffle","title":"Waffel","value":90,"label":"von 100","src":"Quelle: Test","notes":n("Waffel")},
   {"layout":"chart","kind":"meter","title":"Tacho","value":[30,75],"label":"Auslastung","suf":"%","src":"Quelle: Test","notes":[n("a"),n("b")]},
   {"layout":"image","img":"FOTO","title":"Bild links","text":"Text rechts neben dem Bild.","credit":"Foto: Poly Haven, CC0","notes":n("Bild")},
   {"layout":"image","img":"FOTO","fit":"full","title":"Vollbild mit Titel","notes":n("Vollbild")},
   {"layout":"stage","text":"Nur das Objekt","notes":n("Bühne")},
   {"layout":"text","title":"Effekt: Schreibmaschine","text":{"text":"Erst das","fx":"type","v":["Erst das","Dann das"],"mode":"strike"},"notes":[n("a"),n("b")]},
   {"layout":"number","tag":"Füllen","value":{"text":"97 %","fx":"fill","v":["0","97"]},"label":"gefüllt","src":"Quelle: Test","notes":[n("a"),n("b")]},
   {"layout":"title","title":"Zwischentitel **zwei**","sub":"Kapitel zwei","place":"left","notes":n("Zwischentitel")},
   {"layout":"text","title":"Wörter tauschen","text":"Wir brauchen [[Energie|Wasser|Zeit]]","notes":[n("a"),n("b"),n("c")]},
  ]
  D={"format":"stagelo-deck/1","title":"QA "+st,"style":st,"duration":5,"sourceLevel":"web","object":({"obj":"earth","state":{"lon":15,"lat":25}} if ob=="earth" else {"obj":"model","state":{"src":"lib:"+ob,"spin":5}}),"media":{"FOTO":IMGNAME},
     "sources":[{"title":"Testquelle","site":"Test","short":"Test","url":"https://example.org","accessed":"2026-12-16"},{"title":"Table Mountain 1 (Foto)","site":"Poly Haven","url":"https://polyhaven.com/a/table_mountain_1","accessed":"2026-12-20"}],"slides":S}
  os.makedirs(os.path.join(DD,f'zz-qa-{st}'),exist_ok=True);open(os.path.join(DD,f'zz-qa-{st}',IMGNAME),'wb').write(IMGDATA)
  json.dump(D,open(os.path.join(DD,f'zz-qa-{st}.json'),'w'),ensure_ascii=False,indent=1)
