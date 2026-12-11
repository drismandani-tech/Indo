import math, itertools
INK='#2b2230'; LW=4.5
_id=itertools.count()
def R(a,v):a=math.radians(a);return (v[0]*math.cos(a)-v[1]*math.sin(a),v[0]*math.sin(a)+v[1]*math.cos(a))
def add(p,q):return (p[0]+q[0],p[1]+q[1])
def lerp(a,b,t):return (a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t)
def fmt(pts):return ' '.join(f'{x:.1f},{y:.1f}' for x,y in pts)
SHADE='url(#shd)'
def tube(p0,p1,p2,w0,w1,w2,col,shade=True,n=24):
    c=(2*p1[0]-(p0[0]+p2[0])/2,2*p1[1]-(p0[1]+p2[1])/2)
    P=[];W=[]
    for i in range(n+1):
        t=i/n;x=(1-t)**2*p0[0]+2*(1-t)*t*c[0]+t*t*p2[0];y=(1-t)**2*p0[1]+2*(1-t)*t*c[1]+t*t*p2[1]
        P.append((x,y));W.append((w0+(w1-w0)*t*2) if t<.5 else (w1+(w2-w1)*(t-.5)*2))
    L=[];Rr=[]
    for i,(x,y) in enumerate(P):
        a=P[min(i+1,n)];b=P[max(i-1,0)];dx,dy=a[0]-b[0],a[1]-b[1];d=math.hypot(dx,dy) or 1;nx,ny=-dy/d,dx/d;w=W[i]/2
        L.append((x+nx*w,y+ny*w));Rr.append((x-nx*w,y-ny*w))
    def capc(cn,dirv,w,flip):
        out=[];a0=math.atan2(dirv[1],dirv[0])
        for k in range(1,10):
            a=a0+(math.pi/2 - k*math.pi/10)*flip
            out.append((cn[0]+math.cos(a)*w,cn[1]+math.sin(a)*w))
        return out
    d_end=(P[-1][0]-P[-2][0],P[-1][1]-P[-2][1]);d_st=(P[0][0]-P[1][0],P[0][1]-P[1][1])
    pts=L+capc(P[-1],d_end,W[-1]/2,-1)+Rr[::-1]+capc(P[0],d_st,W[0]/2,-1)
    s=f'<polygon points="{fmt(pts)}" fill="{col}" stroke="{INK}" stroke-width="{LW}" stroke-linejoin="round"/>'
    if shade:s+=f'<polygon points="{fmt(pts)}" fill="{SHADE}"/>'
    return s
def cap(x1,y1,x2,y2,w,col):return tube((x1,y1),((x1+x2)/2,(y1+y2)/2),(x2,y2),w,w*.95,w*.85,col,False,8)
def rawit(x,y,a=0,s=1):
    return f'<g transform="translate({x},{y}) rotate({a}) scale({s})"><path d="M-1,2 C10,6 14,24 11,42 C9,52 5,57 2,60 C0,50 -7,30 -7,14 C-7,7 -5,3 -1,2Z" fill="#e8312a" stroke="{INK}" stroke-width="3.5" stroke-linejoin="round"/><path d="M-7,4 L-2,-2 L2,4 L7,-1 L6,6 Q0,9 -7,4Z" fill="#3d9b3a" stroke="{INK}" stroke-width="3" stroke-linejoin="round"/><path d="M0,-1 C-1,-8 2,-13 7,-15" fill="none" stroke="#3d9b3a" stroke-width="4.5" stroke-linecap="round"/><path d="M4,12 C7,20 7,30 5,38" fill="none" stroke="#ff9f90" stroke-width="3" stroke-linecap="round"/></g>'
def steam(x,y,s=1):return f'<g transform="translate({x},{y}) scale({s})"><path d="M0,0 c-14,0 -18,-18 -6,-24 c-2,-16 18,-20 24,-8 c10,-8 26,0 20,14 c12,4 8,20 -6,18 c-6,8 -24,8 -32,0z" fill="#fff" stroke="{INK}" stroke-width="4"/></g>'
def drop(x,y,s=1,a=0):return f'<g transform="translate({x},{y}) rotate({a}) scale({s})"><path d="M0,-14 C6,-4 10,2 10,8 A10,10 0 0 1 -10,8 C-10,2 -6,-4 0,-14Z" fill="#8fd0ff" stroke="{INK}" stroke-width="3.5"/><circle cx="-3" cy="6" r="2.5" fill="#fff"/></g>'
def hand_local(kind,skin,obj=''):
    g=''
    if kind=='open':
        for fx,a,l in ((-8,-10,17),(-2.5,-3,20),(3,3,20),(8.5,10,16)):
            ex=fx+math.sin(math.radians(a))*l;ey=14+math.cos(math.radians(a))*l
            g+=tube((fx,12),((fx+ex)/2,(12+ey)/2),(ex,ey),7.5,7,6,skin,False,8)
        g+=tube((9,6),(15,12),(20,20),8,7,6.5,skin,False,8)
        g+=f'<path d="M-12,2 Q-13,18 -8,20 L8,20 Q13,18 12,2 Q0,-4 -12,2Z" fill="{skin}" stroke="{INK}" stroke-width="{LW-.5}" stroke-linejoin="round"/>'
    else:
        g+=obj
        g+=f'<path d="M-12,0 Q-14,22 -6,26 Q0,28 6,26 Q14,22 12,0 Q0,-6 -12,0Z" fill="{skin}" stroke="{INK}" stroke-width="{LW-.5}" stroke-linejoin="round"/>'
        g+=f'<path d="M-7,25 L-7,19 M0,26.5 L0,19 M7,25 L7,19" stroke="{INK}" stroke-width="2.6" stroke-linecap="round"/>'
        if kind=='thumb':g+=tube((-5,18),(-5,28),(-4,38),9,8,7,skin,False,8)
        else:g+=f'<path d="M11,5 Q18,13 3,16" fill="{skin}" stroke="{INK}" stroke-width="3.5" stroke-linecap="round" stroke-linejoin="round"/>'
    return g
def thumbup(w,skin):
    x,y=w;return f'<g transform="translate({x:.1f},{y:.1f})">'+tube((-6,-8),(-6,-20),(-4,-30),10,9,8,skin,False,8)+f'<rect x="-14" y="-12" width="28" height="26" rx="10" fill="{skin}" stroke="{INK}" stroke-width="4"/><path d="M-14,-3 L-2,-3 M-14,4 L-2,4 M-14,11 L-3,11" stroke="{INK}" stroke-width="2.6" stroke-linecap="round"/></g>'
def hand(elb,wr,skin,kind='fist',obj='',s=1):
    a=math.degrees(math.atan2(wr[1]-elb[1],wr[0]-elb[0]))-90
    return f'<g transform="translate({wr[0]:.1f},{wr[1]:.1f}) rotate({a:.1f}) scale({s},1)">{hand_local(kind,skin,obj)}</g>'

FACE='M0,-48 C26,-48 42,-30 42,-4 C42,22 30,44 0,50 C-30,44 -42,22 -42,-4 C-42,-30 -26,-48 0,-48Z'
def face(expr,ey=2,dot=False):
    g='';x1,x2=-15,15;L=f'stroke="{INK}" stroke-linecap="round" stroke-linejoin="round" fill="none"'
    if expr in('smile','smug','happy'):
        if expr=='happy':g+=f'<path d="M{x1-8},{ey+2} Q{x1},{ey-7} {x1+8},{ey+2} M{x2-8},{ey+2} Q{x2},{ey-7} {x2+8},{ey+2}" {L} stroke-width="4.5"/>'
        else:
            for x in(x1,x2):
                if dot:g+=f'<ellipse cx="{x}" cy="{ey+1}" rx="4.6" ry="6" fill="{INK}"/><circle cx="{x+1.6}" cy="{ey-1.5}" r="1.6" fill="#fff"/>'
                else:g+=f'<ellipse cx="{x}" cy="{ey}" rx="7" ry="8.5" fill="#fff" stroke="{INK}" stroke-width="3.5"/><circle cx="{x+1}" cy="{ey+1}" r="4.8" fill="{INK}"/><circle cx="{x+2.5}" cy="{ey-1}" r="1.6" fill="#fff"/>'
                if expr=='smug':g+=f'<path d="M{x-8},{ey-1} Q{x},{ey-4} {x+8},{ey-1} L{x+9},{ey-11} L{x-9},{ey-11}Z" fill="var(--sk)"/><path d="M{x-8},{ey-1} Q{x},{ey-3} {x+8},{ey-1}" {L} stroke-width="3.5"/>'
        by=ey-15
        g+=f'<path d="M{x1-9},{by+1} Q{x1-1},{by-5} {x1+8},{by-1}" {L} stroke-width="4.5"/>'
        g+=f'<path d="M{x2-8},{by-(6 if expr=="smug" else 1)} Q{x2+1},{by-(10 if expr=="smug" else 5)} {x2+9},{by-(4 if expr=="smug" else -1)}" {L} stroke-width="4.5"/>'
        g+=f'<path d="M-1,{ey+8} Q-6,{ey+17} 1,{ey+18}" {L} stroke="#b7795a" stroke-width="3.5"/>'
        if expr=='smug':g+=f'<path d="M-11,{ey+28} Q2,{ey+34} 13,{ey+24}" {L} stroke-width="4.5"/>'
        elif expr=='happy':g+=f'<path d="M-13,{ey+25} Q0,{ey+42} 13,{ey+25} Q0,{ey+29} -13,{ey+25}Z" fill="#8a2030" stroke="{INK}" stroke-width="3.5" stroke-linejoin="round"/><path d="M-6,{ey+33} Q0,{ey+30} 6,{ey+33} Q0,{ey+38} -6,{ey+33}Z" fill="#ff7f90"/>'
        else:g+=f'<path d="M-12,{ey+26} Q0,{ey+36} 12,{ey+26}" {L} stroke-width="4.5"/>'
        g+=f'<ellipse cx="-27" cy="{ey+16}" rx="8" ry="5" fill="#ff8f9a" opacity=".55"/><ellipse cx="27" cy="{ey+16}" rx="8" ry="5" fill="#ff8f9a" opacity=".55"/>'
    elif expr=='hot':
        g+=f'<path d="M{x1-9},{ey-7} Q{x1},{ey-2} {x1+6},{ey} Q{x1},{ey+2} {x1-9},{ey+7} M{x2+9},{ey-7} Q{x2},{ey-2} {x2-6},{ey} Q{x2},{ey+2} {x2+9},{ey+7}" {L} stroke-width="4.5"/>'
        g+=f'<path d="M{x1-10},{ey-17} Q{x1},{ey-15} {x1+8},{ey-11} M{x2-8},{ey-11} Q{x2},{ey-15} {x2+10},{ey-17}" {L} stroke-width="4.5"/>'
        g+=f'<path d="M-17,{ey+19} Q0,{ey+11} 17,{ey+19} Q15,{ey+46} 0,{ey+48} Q-15,{ey+46} -17,{ey+19}Z" fill="#8a2030" stroke="{INK}" stroke-width="3.5" stroke-linejoin="round"/><path d="M-9,{ey+39} Q0,{ey+31} 9,{ey+39} Q0,{ey+47} -9,{ey+39}Z" fill="#ff7f90"/>'
        g+=f'<path d="M{x1-1},{ey+7} C{x1-5},{ey+20} {x1-8},{ey+32} {x1-6},{ey+44} M{x2+1},{ey+7} C{x2+5},{ey+20} {x2+8},{ey+32} {x2+6},{ey+44}" {L} stroke="#8fd0ff" stroke-width="4.5"/>'
    elif expr=='shock':
        for x in(x1,x2):g+=f'<ellipse cx="{x}" cy="{ey}" rx="9" ry="10.5" fill="#fff" stroke="{INK}" stroke-width="3.5"/><circle cx="{x}" cy="{ey+1}" r="3.8" fill="{INK}"/>'
        g+=f'<path d="M{x1-9},{ey-19} Q{x1},{ey-25} {x1+9},{ey-20} M{x2-9},{ey-20} Q{x2},{ey-25} {x2+9},{ey-19}" {L} stroke-width="4.5"/>'
        g+=f'<ellipse cx="0" cy="{ey+30}" rx="8.5" ry="11.5" fill="#8a2030" stroke="{INK}" stroke-width="3.5"/>'
    return g

def person(c,pz):
    """pz: dict hip,ht,chest,st,head,hr,legs[(knee,ankle)x2],arms[dict]x2,expr"""
    uid=next(_id);skin=c['skin'];hot=pz['expr']=='hot';sk=c.get('hotskin',skin) if hot else skin
    hip,ht,chest,st,head,hr=pz['hip'],pz['ht'],pz['chest'],pz['st'],pz['head'],pz['hr']
    sw,ww,belly=c['sw'],c['ww'],c.get('belly',0)
    shL=add(chest,R(st,(-sw,0)));shR=add(chest,R(st,(sw,0)));wL=add(hip,R(ht,(-ww,0)));wR=add(hip,R(ht,(ww,0)))
    g=''
    # legs
    for s,(kn,an) in zip((-1,1),pz['legs']):
        g+=f'<ellipse cx="{an[0]+s*6}" cy="{an[1]+12}" rx="24" ry="5" fill="#000" opacity=".16"/>'
        hj=add(hip,R(ht,(s*20,6)))
        if c.get('shorts'):g+=tube(hj,kn,an,30,22,18,skin)
        elif c.get('dress'):g+=tube(lerp(kn,an,.3),lerp(kn,an,.65),an,16,15,14,skin)
        else:
            g+=tube(hj,kn,an,34,27,23,c['pants'])
            o1=add(hj,(s*7,4));o2=add(kn,(s*6,0));o3=add(an,(s*5,-6))
            g+=f'<path d="M{o1[0]:.1f},{o1[1]:.1f} Q{o2[0]:.1f},{o2[1]:.1f} {o3[0]:.1f},{o3[1]:.1f}" stroke="#fff" stroke-opacity=".35" stroke-width="1.6" stroke-dasharray="4 3" fill="none"/><path d="M{kn[0]-10:.1f},{kn[1]-4:.1f} q10,5 20,0" stroke="{INK}" stroke-opacity=".3" stroke-width="2.2" fill="none" stroke-linecap="round"/>'
        sx=an[0]+s*6;sy=an[1]+6
        if c['shoe']=='sandal':g+=f'<path d="M{sx-19},{sy+2} Q{sx-18},{sy-9} {sx},{sy-9} Q{sx+18},{sy-9} {sx+20},{sy+2} Q{sx},{sy+6} {sx-19},{sy+2}Z" fill="{c["shoecol"]}" stroke="{INK}" stroke-width="{LW}" stroke-linejoin="round"/>'
        else:g+=f'<path d="M{sx-s*2-20},{sy+4} Q{sx-22},{sy-14} {sx-2},{sy-14} Q{sx+s*14+6},{sy-12} {sx+s*10+12},{sy+4}Z" fill="{c["shoecol"]}" stroke="{INK}" stroke-width="{LW}" stroke-linejoin="round"/><path d="M{sx-19},{sy-1} L{sx+18},{sy-1}" stroke="{c.get("sole","#d9d9e0")}" stroke-width="4"/><path d="M{sx-8},{sy-12} l5,4 M{sx-2},{sy-13} l5,4 M{sx+4},{sy-12} l5,4" stroke="{INK}" stroke-width="2" stroke-linecap="round" opacity=".6"/><path d="M{sx+s*8-6},{sy-9} q{s*6},2 {s*10},10" stroke="{INK}" stroke-width="2" fill="none" opacity=".45"/>'
    if c.get('shorts') or not c.get('dress'):
        hjL=add(hip,R(ht,(-20,6)));hjR=add(hip,R(ht,(20,6)))
        if c.get('shorts'):
            hem=[]
            for s,(kn,an),hj in zip((-1,1),pz['legs'],(hjL,hjR)):
                hc=lerp(hj,kn,.74);d=(kn[0]-hj[0],kn[1]-hj[1]);L=math.hypot(*d);nx,ny=-d[1]/L,d[0]/L
                p1=(hc[0]+nx*23,hc[1]+ny*23);p2=(hc[0]-nx*23,hc[1]-ny*23)
                hem.append((p1,p2) if abs(p1[0]-hip[0])>abs(p2[0]-hip[0]) else (p2,p1))
            (oL,iL),(oR,iR)=hem
            sp=f'M{wL[0]-6:.1f},{wL[1]-8:.1f} L{wR[0]+6:.1f},{wR[1]-8:.1f} Q{wR[0]+10:.1f},{(wR[1]+oR[1])/2:.1f} {oR[0]:.1f},{oR[1]:.1f} L{iR[0]:.1f},{iR[1]:.1f} Q{hip[0]+6:.1f},{hip[1]+34:.1f} {hip[0]:.1f},{hip[1]+30:.1f} Q{hip[0]-6:.1f},{hip[1]+34:.1f} {iL[0]:.1f},{iL[1]:.1f} L{oL[0]:.1f},{oL[1]:.1f} Q{wL[0]-10:.1f},{(wL[1]+oL[1])/2:.1f} {wL[0]-6:.1f},{wL[1]-8:.1f}Z'
            g+=f'<path d="{sp}" fill="{c["pants"]}" stroke="{INK}" stroke-width="{LW}" stroke-linejoin="round"/><path d="{sp}" fill="{SHADE}"/>'
        else:
            pp=[(hjL[0]-17,wL[1]-8),(hjR[0]+17,wR[1]-8),(hjR[0]+17,hjR[1]+16),(hip[0],hip[1]+30),(hjL[0]-17,hjL[1]+16)]
            g+=f'<polygon points="{fmt(pp)}" fill="{c["pants"]}"/><path d="M{pp[0][0]:.1f},{pp[0][1]:.1f} L{pp[4][0]:.1f},{pp[4][1]:.1f} M{pp[1][0]:.1f},{pp[1][1]:.1f} L{pp[2][0]:.1f},{pp[2][1]:.1f}" stroke="{INK}" stroke-width="{LW}"/>'
    if c.get('dress'):
        a,b=add(wL,(-2,-10)),add(wR,(2,-10));lo=pz['legs'][0][1][1]-14
        g+=f'<path d="M{a[0]:.1f},{a[1]:.1f} L{b[0]:.1f},{b[1]:.1f} C{b[0]+20:.1f},{b[1]+60:.1f} {b[0]+40:.1f},{lo-40} {b[0]+38:.1f},{lo} Q{hip[0]},{lo+14} {a[0]-38:.1f},{lo} C{a[0]-40:.1f},{lo-40} {a[0]-20:.1f},{a[1]+60:.1f} {a[0]:.1f},{a[1]:.1f}Z" id="dr{uid}" fill="{c["shirt"]}" stroke="{INK}" stroke-width="{LW}" stroke-linejoin="round"/>'
        g+=f'<clipPath id="dc{uid}"><use href="#dr{uid}"/></clipPath><g clip-path="url(#dc{uid})">'+''.join(f'<circle cx="{x}" cy="{y}" r="5.5" fill="#f1d48a"/><circle cx="{x}" cy="{y}" r="2" fill="{INK}"/>' for x in range(int(a[0])-50,int(b[0])+60,24) for y in range(int(a[1])+20,lo+10,26))+f'<path d="M0,0 H300 V460 H0Z" fill="{SHADE}"/></g>'
    # torso
    tp=(f'M{shL[0]+12:.1f},{shL[1]-9:.1f} Q{shL[0]-4:.1f},{shL[1]-8:.1f} {shL[0]-5:.1f},{shL[1]+12:.1f} '
        f'C{shL[0]-7-belly:.1f},{shL[1]+80:.1f} {wL[0]-belly:.1f},{wL[1]-40:.1f} {wL[0]:.1f},{wL[1]+4:.1f} '
        f'Q{hip[0]:.1f},{hip[1]+14:.1f} {wR[0]:.1f},{wR[1]+4:.1f} '
        f'C{wR[0]+belly:.1f},{wR[1]-40:.1f} {shR[0]+7+belly:.1f},{shR[1]+80:.1f} {shR[0]+5:.1f},{shR[1]+12:.1f} '
        f'Q{shR[0]+4:.1f},{shR[1]-8:.1f} {shR[0]-12:.1f},{shR[1]-9:.1f}Z')
    g+=f'<clipPath id="tc{uid}"><path d="{tp}"/></clipPath><path d="{tp}" fill="{c["shirt"]}"/><g clip-path="url(#tc{uid})">'
    if c.get('batik'):g+=''.join(f'<g transform="translate({x},{y})"><ellipse cx="0" cy="-6" rx="4" ry="6" fill="#f3d9a4"/><ellipse cx="0" cy="6" rx="4" ry="6" fill="#f3d9a4"/><ellipse cx="-6" cy="0" rx="6" ry="4" fill="#f3d9a4"/><ellipse cx="6" cy="0" rx="6" ry="4" fill="#f3d9a4"/><circle r="2.2" fill="{INK}"/></g>' for x in range(int(shL[0])-30,int(shR[0])+40,24) for y in range(int(chest[1])-10,int(hip[1])+20,24))+f'<path d="M{chest[0]+2},{chest[1]} Q{(chest[0]+hip[0])/2+3},{(chest[1]+hip[1])/2} {hip[0]+2},{hip[1]+12}" stroke="#7d2c1d" stroke-width="3.5" fill="none"/>'
    if c.get('stripes'):g+=''.join(f'<path d="M0,{y} Q150,{y+6} 300,{y}" stroke="{c["shirt2"]}" stroke-width="13" fill="none"/>' for y in (int(chest[1])+52,int(chest[1])+80))
    if c.get('hoodie'):g+=f'<path d="M{hip[0]-34},{hip[1]-48} Q{hip[0]},{hip[1]-54} {hip[0]+34},{hip[1]-48} L{hip[0]+40},{hip[1]+4} L{hip[0]-40},{hip[1]+4}Z" fill="{c["shirt2"]}" stroke="{INK}" stroke-width="3.5"/><path d="M{chest[0]-8},{chest[1]+2} Q{chest[0]-12},{chest[1]+30} {chest[0]-8},{chest[1]+46} M{chest[0]+8},{chest[1]+2} Q{chest[0]+12},{chest[1]+30} {chest[0]+8},{chest[1]+46}" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round"/>'
    g+=f'<path d="M{wL[0]+8:.1f},{hip[1]-34:.1f} q8,10 20,14 M{wR[0]-8:.1f},{hip[1]-34:.1f} q-8,10 -20,14 M{chest[0]-sw*.55:.1f},{chest[1]+40:.1f} q10,6 18,4" stroke="{INK}" stroke-opacity=".28" stroke-width="2.4" fill="none" stroke-linecap="round"/>'
    if c.get('batik'):
        for t in(.22,.46,.7):
            bp=lerp(chest,hip,t);g+=f'<circle cx="{bp[0]+2:.1f}" cy="{bp[1]+6:.1f}" r="3.2" fill="#f6e7c4" stroke="{INK}" stroke-width="1.6"/>'
        g+=f'<path d="M{chest[0]-sw*.62:.1f},{chest[1]+30:.1f} h22 v20 q-11,5 -22,0Z" fill="#a33d2a" stroke="{INK}" stroke-width="2.4" stroke-linejoin="round"/>'
    if c.get('hoodie'):
        g+=f'<path d="M{hip[0]-30},{hip[1]-42} Q{hip[0]},{hip[1]-47} {hip[0]+30},{hip[1]-42}" stroke="#fff" stroke-opacity=".5" stroke-width="1.6" stroke-dasharray="4 3" fill="none"/><rect x="{chest[0]-11}" y="{chest[1]+44}" width="6" height="9" rx="2" fill="#eee" stroke="{INK}" stroke-width="1.6"/><rect x="{chest[0]+5}" y="{chest[1]+44}" width="6" height="9" rx="2" fill="#eee" stroke="{INK}" stroke-width="1.6"/>'
    if c.get('stripes'):
        g+=f'<path d="M{chest[0]-17},{chest[1]-6} Q{chest[0]},{chest[1]+10} {chest[0]+17},{chest[1]-6}" stroke="{c["shirt2"]}" stroke-width="5" fill="none"/>'
    if c.get('jacket'):
        cx_,cy_=chest;hx_,hy_=hip
        g+=f'<path d="M{cx_-16},{cy_-10} L{cx_+16},{cy_-10} L{hx_+14},{hy_+14} L{hx_-14},{hy_+14}Z" fill="#fbfbf8"/><path d="M{cx_-16},{cy_-10} L{hx_-14},{hy_+14} M{cx_+16},{cy_-10} L{hx_+14},{hy_+14}" stroke="{INK}" stroke-width="3.5"/><path d="M{cx_-16},{cy_-10} L{cx_-30},{cy_+22} L{cx_-14},{cy_+30} M{cx_+16},{cy_-10} L{cx_+30},{cy_+22} L{cx_+14},{cy_+30}" stroke="{INK}" stroke-width="3.5" fill="{c['shirt2']}" stroke-linejoin="round"/><path d="M{cx_-34},{cy_+46} L{cx_-22},{cy_+46} M{cx_+22},{cy_+46} L{cx_+34},{cy_+46}" stroke="{INK}" stroke-width="3"/><circle cx="{cx_-20}" cy="{cy_+70}" r="2.5" fill="#d9b46a"/><circle cx="{cx_+20}" cy="{cy_+70}" r="2.5" fill="#d9b46a"/><path d="M{hx_-40},{hy_-4} L{hx_+40},{hy_-4}" stroke="{c['shirt2']}" stroke-width="10"/>'
    g+=f'<path d="{tp}" fill="{SHADE}"/></g><path d="{tp}" fill="none" stroke="{INK}" stroke-width="{LW}" stroke-linejoin="round"/>'
    if c.get('apron'):
        top=add(chest,(0,40));lo=pz['legs'][0][1][1]-40
        g+=f'<path d="M{top[0]-28},{top[1]} Q{top[0]},{top[1]-4} {top[0]+28},{top[1]} C{top[0]+34},{top[1]+90} {top[0]+42},{lo-60} {top[0]+40},{lo} Q{top[0]},{lo+10} {top[0]-40},{lo} C{top[0]-42},{lo-60} {top[0]-34},{top[1]+90} {top[0]-28},{top[1]}Z" fill="#fbf1dc" stroke="{INK}" stroke-width="{LW}" stroke-linejoin="round"/><rect x="{top[0]-17}" y="{top[1]+96}" width="34" height="24" rx="6" fill="#f3e4c6" stroke="{INK}" stroke-width="3.5"/><path d="M{top[0]-26},{top[1]+2} L{shL[0]+14},{shL[1]-4} M{top[0]+26},{top[1]+2} L{shR[0]-14},{shR[1]-4}" stroke="{INK}" stroke-width="3.5"/>'
    # neck
    hs=c.get('hs',1);nb=add(chest,(0,-2));nt=add(head,R(hr,(0,40*hs)))
    g+=tube(nb,lerp(nb,nt,.5),nt,24,23,22,sk)+f'<ellipse cx="{nt[0]:.1f}" cy="{nt[1]+4:.1f}" rx="11" ry="7" fill="#5a2a3a" opacity=".25"/>'
    if c.get('hoodie'):g+=f'<path d="M{chest[0]-40},{chest[1]-4} Q{chest[0]},{chest[1]-26} {chest[0]+40},{chest[1]-4} Q{chest[0]},{chest[1]+16} {chest[0]-40},{chest[1]-4}Z" fill="{c["shirt2"]}" stroke="{INK}" stroke-width="{LW}" stroke-linejoin="round"/>'
    elif c.get('collar'):g+=f'<path d="M{chest[0]-20},{chest[1]-14} L{chest[0]},{chest[1]+10} L{chest[0]+20},{chest[1]-14} L{chest[0]+30},{chest[1]-4} L{chest[0]+6},{chest[1]+20} L{chest[0]},{chest[1]+12} L{chest[0]-6},{chest[1]+20} L{chest[0]-30},{chest[1]-4}Z" fill="{c["shirt"]}" stroke="{INK}" stroke-width="{LW}" stroke-linejoin="round"/>'
    else:g+=f'<path d="M{chest[0]-17},{chest[1]-10} Q{chest[0]},{chest[1]+6} {chest[0]+17},{chest[1]-10}" fill="none" stroke="{INK}" stroke-width="{LW}"/>'
    if c.get('towel'):
        x,y=chest;g+=f'<path d="M{x-36},{y-10} Q{x},{y+16} {x+36},{y-10} Q{x+42},{y+4} {x+38},{y+8} Q{x},{y+36} {x-38},{y+8} Q{x-42},{y+4} {x-36},{y-10}Z" fill="#fff" stroke="{INK}" stroke-width="{LW}" stroke-linejoin="round"/><path d="M{x-36},{y+1} Q{x},{y+26} {x+36},{y+1}" stroke="#2f7fd0" stroke-width="3.5" fill="none"/><path d="M{x-36},{y+4} C{x-40},{y+30} {x-42},{y+50} {x-40},{y+66} L{x-22},{y+68} C{x-22},{y+50} {x-22},{y+30} {x-20},{y+14}Z" fill="#fff" stroke="{INK}" stroke-width="{LW}" stroke-linejoin="round"/><path d="M{x-40},{y+52} L{x-22},{y+54}" stroke="#2f7fd0" stroke-width="3.5"/><path d="M{x-38},{y+68} v6 M{x-33},{y+68} v6 M{x-28},{y+69} v6 M{x-23},{y+69} v6" stroke="{INK}" stroke-width="2" stroke-linecap="round"/>'
    # arms
    fronts=[]
    def arm(s,a):
        sh=add(shL if s<0 else shR,(-s*6,10));e,w=a['e'],a['w'];o='';lng=c.get('sleeve')=='long'
        A=lerp(sh,e,.62);B=lerp(e,w,.38)
        d=f'M{sh[0]:.1f},{sh[1]:.1f} L{A[0]:.1f},{A[1]:.1f} Q{e[0]:.1f},{e[1]:.1f} {B[0]:.1f},{B[1]:.1f} L{w[0]:.1f},{w[1]:.1f}'
        col=c['shirt'] if lng else skin;W=21 if lng else 18
        o+=f'<path d="{d}" fill="none" stroke="{INK}" stroke-width="{W+9}" stroke-linecap="round" stroke-linejoin="round"/><path d="{d}" fill="none" stroke="{col}" stroke-width="{W}" stroke-linecap="round" stroke-linejoin="round"/>'
        if lng:
            m=lerp(B,w,.55);o+=f'<path d="M{m[0]:.1f},{m[1]:.1f} L{w[0]:.1f},{w[1]:.1f}" stroke="{INK}" stroke-width="{W+11}" stroke-linecap="round"/><path d="M{m[0]:.1f},{m[1]:.1f} L{w[0]:.1f},{w[1]:.1f}" stroke="{c.get("shirt2",col)}" stroke-width="{W+2}" stroke-linecap="round"/>'
        else:
            se=lerp(sh,e,.5);o+=f'<path d="M{sh[0]:.1f},{sh[1]:.1f} L{se[0]:.1f},{se[1]:.1f}" stroke="{INK}" stroke-width="35" stroke-linecap="round"/><path d="M{sh[0]:.1f},{sh[1]:.1f} L{se[0]:.1f},{se[1]:.1f}" stroke="{c["shirt"]}" stroke-width="26" stroke-linecap="round"/>'
        dx,dy=B[0]-A[0],B[1]-A[1];L=math.hypot(dx,dy) or 1;nx,ny=-dy/L,dx/L
        for off in(-5,3):
            px,py=e[0]+dx/L*off,e[1]+dy/L*off
            o+=f'<path d="M{px-nx*6:.1f},{py-ny*6:.1f} q{dx/L*3:.1f},{dy/L*3:.1f} {nx*10:.1f},{ny*10:.1f}" stroke="{INK}" stroke-opacity=".35" stroke-width="2" fill="none" stroke-linecap="round"/>'
        if c.get('watch') and s<0:
            wp=lerp(B,w,.82);ang=math.degrees(math.atan2(w[1]-B[1],w[0]-B[0]))
            o+=f'<g transform="translate({wp[0]:.1f},{wp[1]:.1f}) rotate({ang:.1f})"><rect x="-4" y="-11" width="8" height="22" rx="2" fill="#2d2d33" stroke="{INK}" stroke-width="2"/><circle cx="0" cy="0" r="5" fill="#cfe6ff" stroke="{INK}" stroke-width="2"/></g>'
        if a.get('k')=='thumbup':o+=thumbup(w,skin)
        else:o+=hand(B,w,skin,a.get('k','fist'),a.get('obj',''),s)
        return o
    def capsule_clip(a,cid):
        e,w=a['e'],a['w'];p=lerp(e,w,.22);d=(w[0]-p[0],w[1]-p[1]);L=math.hypot(*d) or 1;u=(d[0]/L,d[1]/L);n=(-u[1],u[0]);r=34
        q=(w[0]+u[0]*44,w[1]+u[1]*44)
        pts=[(p[0]+n[0]*r,p[1]+n[1]*r),(q[0]+n[0]*r,q[1]+n[1]*r),(q[0]-n[0]*r,q[1]-n[1]*r),(p[0]-n[0]*r,p[1]-n[1]*r)]
        return f'<clipPath id="{cid}"><polygon points="{fmt(pts)}"/></clipPath>'
    for s,a in zip((-1,1),pz['arms']):
        g+=arm(s,a)
        if a.get('front'):fronts.append((s,a))
    # head (local)
    hg=f'<g transform="translate({head[0]},{head[1]}) rotate({hr}) scale({hs})" style="--sk:{sk}">'
    hg+=c.get('hair_back','')
    if c.get('hijab') and c.get('hijab_short'):
        HP='M0,-60 C46,-60 58,-22 56,14 C62,40 58,62 40,72 Q0,86 -40,72 C-58,62 -62,40 -56,14 C-58,-22 -46,-60 0,-60Z'
        hg+=f'<path d="{HP}" fill="{c["hijab"]}" stroke="{INK}" stroke-width="{LW}" stroke-linejoin="round"/><path d="{HP}" fill="{SHADE}"/>'
        hg+=f'<path d="M0,-44 C30,-44 40,-20 39,4 C38,30 24,46 0,48 C-24,46 -38,30 -39,4 C-40,-20 -30,-44 0,-44Z" fill="{sk}" stroke="{INK}" stroke-width="{LW}"/>'
        hg+=f'<path d="M-36,-24 Q0,-52 36,-24" stroke="{c["hijab2"]}" stroke-width="7" fill="none" stroke-linecap="round"/><path d="M30,40 Q44,58 30,70" stroke="{c["hijab2"]}" stroke-width="3.5" fill="none" stroke-linecap="round"/>'
    elif c.get('hijab'):
        hg+=f'<path d="M0,-64 C50,-64 64,-20 60,20 C76,50 74,84 54,98 Q0,118 -54,98 C-74,84 -76,50 -60,20 C-64,-20 -50,-64 0,-64Z" fill="{c["hijab"]}" stroke="{INK}" stroke-width="{LW}" stroke-linejoin="round"/><path d="M0,-64 C50,-64 64,-20 60,20 C76,50 74,84 54,98 Q0,118 -54,98 C-74,84 -76,50 -60,20 C-64,-20 -50,-64 0,-64Z" fill="{SHADE}"/>'
        hg+=f'<path d="M0,-44 C30,-44 40,-20 39,4 C38,30 24,46 0,48 C-24,46 -38,30 -39,4 C-40,-20 -30,-44 0,-44Z" fill="{sk}" stroke="{INK}" stroke-width="{LW}"/>'
        hg+=f'<path d="M-36,-22 Q0,-54 36,-22" stroke="{c["hijab2"]}" stroke-width="8" fill="none" stroke-linecap="round"/><path d="M-50,60 Q-20,80 10,74" stroke="{c["hijab2"]}" stroke-width="4" fill="none" stroke-linecap="round"/>'
    else:
        hg+=f'<ellipse cx="-41" cy="4" rx="8" ry="11" fill="{sk}" stroke="{INK}" stroke-width="{LW}"/><ellipse cx="41" cy="4" rx="8" ry="11" fill="{sk}" stroke="{INK}" stroke-width="{LW}"/><path d="M-43,0 q4,4 0,9 M43,0 q-4,4 0,9" stroke="#b7795a" stroke-width="2.4" fill="none" stroke-linecap="round"/>'
        hg+=f'<path d="{FACE}" fill="{sk}" stroke="{INK}" stroke-width="{LW}"/><path d="{FACE}" fill="{SHADE}"/>'
    hg+=c.get('hair','')+face(pz['expr'],dot=c.get('doteyes',False))
    if c.get('lashes') and pz['expr'] not in('hot',):hg+=f'<path d="M-23,-3 l-5,-3 M-22,1 l-6,0 M23,-3 l5,-3 M22,1 l6,0" stroke="{INK}" stroke-width="2.4" stroke-linecap="round"/>'
    if c.get('brooch') and c.get('hijab_short'):hg+='<circle cx="-24" cy="54" r="5" fill="#f4c84a" stroke="'+INK+'" stroke-width="2"/><circle cx="-25.5" cy="52.5" r="1.6" fill="#fff"/>'
    if c.get('kumis'):
        if hot:hg+=f'<path d="M-24,20 C-30,10 -22,6 -14,14 L14,14 C22,6 30,10 24,20 Q0,14 -24,20Z" fill="{INK}"/>'
        else:hg+=f'<path d="M-26,27 C-22,15 -8,15 0,21 C8,15 22,15 26,27 C14,25 6,27 0,25 C-6,27 -14,25 -26,27Z" fill="{INK}"/>'
    if c.get('glasses'):
        gf='#eef6ff' if hot else 'rgba(200,230,255,.18)'
        hg+=f'<circle cx="-16" cy="2" r="14.5" fill="{gf}" stroke="{c.get("glasscol",INK)}" stroke-width="3.2"/><circle cx="16" cy="2" r="14.5" fill="{gf}" stroke="{c.get("glasscol",INK)}" stroke-width="3.2"/><path d="M-2,0 Q0,-3 2,0" stroke="{c.get("glasscol",INK)}" stroke-width="3.2" fill="none"/><path d="M-24,-6 L-20,-9 M8,-6 L12,-9" stroke="#fff" stroke-width="2.5" stroke-linecap="round" opacity=".8"/>'
        if hot:hg+=f'<path d="M-24,-2 L-8,-2 M8,6 L22,6" stroke="#c9dff0" stroke-width="3.5" stroke-linecap="round"/>'
    if c.get('headtowel') and hot:hg+=f'<path d="M-46,-30 Q0,-52 46,-30 L44,-16 Q0,-36 -44,-16Z" fill="#fff" stroke="{INK}" stroke-width="{LW}" stroke-linejoin="round"/><path d="M-44,-24 Q0,-44 44,-24" stroke="#2f7fd0" stroke-width="3.5" fill="none"/><path d="M44,-26 Q62,-30 66,-16 Q56,-14 48,-18Z M44,-24 Q58,-12 56,0 Q48,-6 44,-16Z" fill="#fff" stroke="{INK}" stroke-width="3.5" stroke-linejoin="round"/>'
    if hot:hg+=steam(-60,-4,.55)+steam(60,-12,.55)+drop(-56,-50,.85)+drop(54,-58,.95,20)
    hg+='</g>'
    g+=hg
    for i,(s,a) in enumerate(fronts):
        cid=f'fc{uid}_{i}';g+=capsule_clip(a,cid)+f'<g clip-path="url(#{cid})">'+arm(s,a)+'</g>'
    return g
