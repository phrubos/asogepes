import cv2,numpy as np,json,sys,subprocess
SRC='C:/Projects/asogepes_webapp_2/public/videos/hero_mobile.mp4'
LOGO='C:/Projects/asogepes_webapp_2/public/images/partners/agroskill.png'
out=sys.argv[1]; only=[int(x) for x in sys.argv[2].split(',')] if len(sys.argv)>2 else None
Hd=json.load(open('mob_H.json')); W,Hh=720,1280
Q=np.float32([[100,285],[600,285],[600,410],[100,410]])
F0,F1=68,166
C={i:cv2.perspectiveTransform(Q[None],np.array(Hd[str(i)]))[0] for i in range(F0,155)}
v=(C[154]-C[146])/8
for i in range(155,F1+1): C[i]=C[154]+v*(i-154)
idx=list(range(F0,F1+1)); Ca=np.array([C[i] for i in idx])
k=np.exp(-0.5*(np.arange(-4,5)/1.5)**2); k/=k.sum(); Cp=np.pad(Ca,((4,4),(0,0),(0,0)),mode='edge')
Cs=sum(k[j]*Cp[j:j+len(idx)] for j in range(9))
Hs={i:cv2.getPerspectiveTransform(Q,Cs[n].astype(np.float32)) for n,i in enumerate(idx)}
def weight(i):   # crossfade weight of the hood shot
    if i<70 or i>164: return 0.0
    if i<84: return (i-70)/14
    if i>150: return (164-i)/14
    return 1.0
lg=cv2.imread(LOGO,cv2.IMREAD_UNCHANGED).astype(np.float32)
LH=64.0; s=LH/lg.shape[0]; cx,cy=285,335
A=np.array([[s,0,cx-s*lg.shape[1]/2],[0,s,cy-s*lg.shape[0]/2],[0,0,1]])
lg=cv2.GaussianBlur(lg,(0,0),0.4/s); rgb=lg[...,:3]; al=lg[...,3]/255
cap=cv2.VideoCapture(SRC); enc=None
if not only:
    enc=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s',f'{W}x{Hh}','-r','24','-i','-',
        '-c:v','libx264','-preset','slow','-crf','16','-pix_fmt','yuv420p','-an',out],stdin=subprocess.PIPE)
for i in range(246):
    ok,f=cap.read()
    if only and i not in only: continue
    # red "A" sliver (start of the old name) in the top right corner
    if 158<=i<=215:
        reg=f[70:165,590:].copy(); b,g,r=[reg[:,:,c].astype(int) for c in range(3)]
        m=(((r-np.maximum(g,b))>20)&(r>105)).astype(np.uint8)*255
        if m.any():
            m=cv2.dilate(m,np.ones((9,9),np.uint8)); f[70:165,590:]=cv2.inpaint(reg,m,6,cv2.INPAINT_TELEA)
    F=f.astype(np.float32); w=weight(i)
    if w>0:
        M=Hs[i]@A; a=cv2.warpPerspective(al,M,(W,Hh),flags=cv2.INTER_LINEAR)
        c=cv2.GaussianBlur(cv2.warpPerspective(rgb,M,(W,Hh),flags=cv2.INTER_LINEAR),(0,0),0.7)
        lum=cv2.cvtColor(f,cv2.COLOR_BGR2GRAY).astype(np.float32)+4
        base=cv2.GaussianBlur(lum,(0,0),14)
        detail=np.clip(lum/cv2.GaussianBlur(lum,(0,0),3),0.6,1.5)
        light=0.97*np.clip(base/135.0,0.55,1.35)**0.7
        hood=cv2.GaussianBlur(F,(0,0),6)
        dec=c*(light*detail)[...,None]; dec=dec*0.88+hood*0.12
        aa=(cv2.GaussianBlur(a,(0,0),0.8)*0.92*w)[...,None]
        F=F*(1-aa)+dec*aa
    o=np.clip(F,0,255).astype(np.uint8)
    if enc: enc.stdin.write(o.tobytes())
    else: cv2.imwrite(f'mcomp_{i:03d}.png',o)
if enc: enc.stdin.close(); enc.wait()
