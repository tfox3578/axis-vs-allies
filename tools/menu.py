# The main menu's hardware: the steel column, its cornice, brass plate buttons, the frame of the setup table and its sunk fields. 1 unit = 100 px
import sys;B_=sys.argv[:];sys.argv=['x','none','40']
src=open('/home/claude/blender/ui/metal.py').read();i=src.find('\nfor k in');j=src.find('\nif ');src=src[:min(x for x in(i,j,len(src)) if x>0)];exec(src);sys.argv=['x','none','40']
ST=lambda:metal('st',(.20,.21,.205),.46,.45,(.55,.55,.52),5);DK=lambda:metal('dk',(.075,.08,.07),.55,.5,(.34,.34,.32),6);BR=lambda:metal('br',(.56,.36,.11),.34,.5,(.95,.76,.38),6)
def btn(name,W,H,lit=0):
    reset();room();st=ST();dk=DK();br=BR();pl=metal('pl',(.36,.245,.085) if not lit else (.62,.43,.15),.42,.35,(.9,.72,.36),4)
    poly(dk,rrect(.01,W-.01,.01,H-.01,.05),0,.05,.012);q=.055
    for a in(rrect(.035,W-.035,.035,H-.035,.045),):poly(br,a,.05,.085,.014)
    poly(dk,rrect(q+.01,W-q-.01,q+.01,H-q-.01,.03),.085,.088,0);poly(pl,rrect(q+.025,W-q-.025,q+.025,H-q-.025,.03),.05,.12,.022)
    for x in(.145,W-.145):screw(br,x,H/2,.12,.036,1.1 if x<1 else .3)
    shot(name,0,W,0,H)
def col():
    reset();room();st=ST();dk=DK();br=BR();W=2.62;H=1.6
    box(st,0,W,-.2,H+.2,0,.06,0)
    for s in(0,1):
        m=lambda a,b:(a,b) if not s else (W-b,W-a)
        box(dk,*m(0,.045),-.2,H+.2,.05,.19,.01);box(st,*m(.045,.13),-.2,H+.2,.05,.15,.02);box(br,*m(.135,.155),-.2,H+.2,.05,.12,.006)
        for k in range(8):x=m(.085,.09)[0];ring(st,x,.1+k*.2,[(0,.19),(.016,.185),(.024,.165),(.026,.15)],20)
    shot('mn_col',0,W,0,H)
def cap():
    reset();room();st=ST();dk=DK();br=BR();W=2.9;z=0
    for h,d,m in((.05,.10,dk),(.10,.20,st),(.03,.16,br),(.09,.26,st),(.04,.30,dk),(.06,.36,st)):box(m,0,W,z,z+h,0,d,.014);z+=h
    for i in range(15):ring(br,.1+i*.193,.10,[(0,.235),(.018,.23),(.026,.205)],20)
    shot('mn_cap',0,W,0,z)
def frame():
    reset();room();st=ST();dk=DK();br=BR();W=2.4
    for a in((0,W,0,.13),(0,W,W-.13,W)):box(st,*a,0,.12,.022)
    for a in((0,.13),(W-.13,W)):box(st,*a,.13,W-.13,0,.12,.022)
    for a in((.135,W-.135,.135,.16),(.135,W-.135,W-.16,W-.135)):box(br,*a,0,.085,.006)
    for a in((.135,.16),(W-.16,W-.135)):box(br,*a,.16,W-.16,0,.085,.006)
    for x in(0,1):
        for z in(0,1):
            P=[(0,0),(.36,0),(.36,.10),(.30,.17),(.17,.17),(.17,.30),(.10,.36),(0,.36)];P=[(W-a if x else a,W-b if z else b) for a,b in P]
            if x!=z:P=P[::-1]
            poly(dk,P,.10,.17,.014)
            for a,b in((.085,.085),(.28,.065),(.065,.28)):screw(br,W-a if x else a,W-b if z else b,.17,.036 if a==b else .024,a*9+x+z)
    shot('mn_frame',0,W,0,W)
def slot():
    reset();room();st=ST();dk=metal('dk',(.045,.048,.042),.6,.25,(.2,.2,.18),5);W=1.2;H=.6
    for a in((0,W,0,.035),(0,W,H-.035,H)):box(st,*a,0,.07,.01)
    for a in((0,.035),(W-.035,W)):box(st,*a,.035,H-.035,0,.07,.01)
    box(dk,.02,W-.02,.02,H-.02,-.03,0,0);shot('mn_slot',0,W,0,H)
btn('mn_btn',2.3,.44);btn('mn_btn1',2.3,.44,1);col();cap();frame();slot()
