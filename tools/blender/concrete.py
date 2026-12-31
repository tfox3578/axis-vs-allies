# the mixed, weathered concrete of the Normandy bunkers, for every other fortification. Needs bk and grime() of berlin.py
def cnf(burn=0):
    def cn(k):   # poured concrete of the Norman coast, mixed on the spot from whatever sand and pebbles were near: no two pours alike. Boards of the mould, pebbles showing, cracks, rust, lime, weed, mud at the foot, old paint
        z=k.xyz(2);hh=lambda q,a:k.m('FRACT',k.mul(k.m('SINE',k.add(k.mul(q,12.9),a)),437.5))
        c=k.mix(lin('#6f695d'),lin('#a39c8b'),k.st(.34,.66,k.noise(.8,6,.65)));c=k.mix(c,lin('#94784f'),k.mul(k.st(.46,.58,k.noise(.33,4,.6,off=21)),.72));c=k.mix(c,lin('#565d60'),k.mul(k.st(.49,.6,k.noise(.4,4,.6,off=33)),.78));c=k.mix(c,lin('#d0c8b6'),k.mul(k.st(.58,.7,k.noise(.55,5,.65,off=41)),.5))
        lf=k.m('FLOOR',k.m('DIVIDE',k.add(z,k.mul(k.noise(.5,2,off=3),.25)),.93));c=k.tint(c,k.add(.78,k.mul(hh(lf,1.3),.4)))   # each day's pour has a shade of its own
        bz=k.m('DIVIDE',z,.26);bd=k.m('FRACT',bz);c=k.tint(c,k.add(.92,k.mul(hh(k.m('FLOOR',bz),4.1),.16)));ln=k.st(.07,.0,bd);c=k.mix(c,k.tint(c,.7),k.mul(ln,k.mul(.6,k.st(.45,.65,k.noise(.8,4,off=44)))));sm=k.st(.05,.0,k.m('FRACT',k.m('DIVIDE',k.add(z,.1),.93)));c=k.mix(c,k.tint(c,.5),k.mul(sm,.6))
        pb=k.n('TexVoronoi');k.put(pb.inputs['Vector'],k.pos());pb.inputs['Scale'].default_value=7;pq=k.mul(k.st(.32,.2,pb.outputs[0]),k.st(.48,.6,k.noise(.7,5,off=4)));c=k.mix(c,k.mix(lin('#6f5e48'),lin('#cfc8b8'),pb.outputs[1]),k.mul(pq,.75))
        pt=k.mul(k.st(.55,.59,k.noise(.42,5,.62,off=52)),k.st(.42,.58,k.noise(2.6,6,.7,off=8)));c=k.mix(c,lin('#5f6647'),k.mul(pt,.55));p2=k.mul(k.st(.57,.61,k.noise(.4,5,.62,off=71)),k.st(.42,.58,k.noise(2.8,6,.7,off=18)));c=k.mix(c,lin('#7d5b3a'),k.mul(p2,.5))
        lm=k.st(.6,.74,k.noise(1.5,5,.65,3,3,.16,61));c=k.mix(c,lin('#ddd8ca'),k.mul(lm,.45));st=k.st(.5,.7,k.noise(1.1,5,.65,2.4,2.4,.2,7));c=k.mix(c,lin('#3f3a32'),k.mul(st,.62));rs=k.st(.62,.72,k.noise(1.6,4,.6,3,3,.18,15));c=k.mix(c,lin('#85492a'),k.mul(rs,.6))
        up=k.st(.75,.95,k.nrm(2));c=k.mix(c,lin('#66693e'),k.mul(k.mul(up,k.st(.46,.62,k.noise(.9,6,.7,off=9))),.8));c=k.mix(c,lin('#4b4438'),k.mul(k.mul(up,k.st(.52,.66,k.noise(1.4,5,.7,off=27))),.6))
        mud=k.mul(k.st(2.1,.55,k.add(z,k.mul(k.noise(1.2,6,.7),1.5))),k.st(-2.6,-.2,z));c=k.mix(c,lin('#54422c'),k.mul(mud,.85))
        cr=k.mul(k.st(.007,.001,k.m('ABSOLUTE',k.sub(k.noise(.42,5,.55,off=14),.5))),k.st(.54,.6,k.noise(.5,3,off=19)));c=k.mix(c,lin('#26221d'),k.mul(cr,.85))
        if burn:
            so=k.st(.62-.2*burn,.74-.12*burn,k.noise(.55,6,.7,off=88));c=k.mix(c,lin('#191714'),k.mul(so,.55+.3*burn));sp=k.st(.62,.66,k.noise(2.2,5,.7,off=93));c=k.mix(c,lin('#c4bba8'),k.mul(sp,.6))
        return grime(k,c,.85),.95,0,k.add(k.add(k.mul(ln,-.02),k.mul(cr,-.03)),k.add(k.mul(pq,.022),k.mul(k.noise(9,5),.022)))
    return cn
