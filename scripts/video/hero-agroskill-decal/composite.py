import cv2,numpy as np,json,sys,subprocess
SRC='C:/Projects/asogepes_webapp_2/public/videos/hero_background_optimized.mp4'
LOGO='C:/Projects/asogepes_webapp_2/public/images/partners/agroskill.png'
out=sys.argv[1]; only=[int(x) for x in sys.argv[2].split(',')] if len(sys.argv)>2 else None
Hd=json.load(open('desk_F.json')); N=451
# --- smooth the track: corners of a big ref quad, gaussian over time, back to homographies
Q=np.float32([[960,215],[1460,215],[1460,335],[960,335]])
C=np.array([cv2.perspectiveTransform(Q[None],np.array(Hd[str(i)]))[0] for i in range(N)])
k=np.exp(-0.5*(np.arange(-4,5)/1.5)**2); k/=k.sum()
Cp=np.pad(C,((4,4),(0,0),(0,0)),mode='edge'); Cs=sum(k[j]*Cp[j:j+N] for j in range(9))
Hs=[cv2.getPerspectiveTransform(Q,Cs[i].astype(np.float32)) for i in range(N)]
# --- removal ratio (clean/original) on the plate crop, in ref coords
x0,y0=990,230
ref=cv2.imread('ref96.png').astype(np.float32); clean=cv2.imread('plate_telea.png').astype(np.float32)
orig=ref[y0:y0+clean.shape[0],x0:x0+clean.shape[1]]
ratio=np.clip((clean+6)/(orig+6),0.25,4.0)
m=cv2.imread('plate_mask.png',0).astype(np.float32)/255
m=cv2.GaussianBlur(cv2.dilate(m,np.ones((5,5))),(0,0),2.0)
MK=cv2.dilate(cv2.imread('plate_mask.png',0),np.ones((7,7),np.uint8))
SM=cv2.GaussianBlur(cv2.dilate(MK,np.ones((5,5),np.uint8)).astype(np.float32)/255,(0,0),2.5)
SM[:4,:]=0; SM[-4:,:]=0; SM[:,:4]=0; SM[:,-4:]=0
T=np.array([[1,0,x0],[0,1,y0],[0,0,1]],np.float64)
# --- logo placed in ref coords
lg=cv2.imread(LOGO,cv2.IMREAD_UNCHANGED).astype(np.float32)
LH=52.0; s=LH/lg.shape[0]; cx,cy=1288,270; ang=np.deg2rad(-1.0)
R=np.array([[np.cos(ang),-np.sin(ang)],[np.sin(ang),np.cos(ang)]])*s
A=np.eye(3); A[:2,:2]=R; A[:2,2]=[cx,cy]-R@[lg.shape[1]/2,lg.shape[0]/2]
lg=cv2.GaussianBlur(lg,(0,0),0.8/s*0.5)        # pre-filter against aliasing
rgb=lg[...,:3]; al=lg[...,3]/255
W,Hh=1920,1080
cap=cv2.VideoCapture(SRC)
enc=None
if not only:
    enc=subprocess.Popen(['ffmpeg','-v','error','-y','-f','rawvideo','-pix_fmt','bgr24','-s','1920x1080','-r','24','-i','-',
        '-c:v','libx264','-preset','slow','-crf','21','-pix_fmt','yuv420p','-movflags','+faststart','-an',out],stdin=subprocess.PIPE)
for i in range(N):
    ok,f=cap.read()
    if only and i not in only: continue
    F=f.astype(np.float32); H=Hs[i]
    # 1) remove old name
    HT=H@T; pw,ph=clean.shape[1],clean.shape[0]
    crop=cv2.warpPerspective(f,np.linalg.inv(HT),(pw,ph),flags=cv2.INTER_LINEAR,borderMode=cv2.BORDER_REPLICATE)
    inp=cv2.inpaint(crop,MK,6,cv2.INTER_LINEAR*0+cv2.INPAINT_TELEA).astype(np.float32)
    back=cv2.warpPerspective(inp,HT,(W,Hh),flags=cv2.INTER_LINEAR)
    sm=cv2.warpPerspective(SM,HT,(W,Hh),flags=cv2.INTER_LINEAR)[...,None]
    F=F*(1-sm)+back*sm
    # 2) decal
    M=H@A
    a=cv2.warpPerspective(al,M,(W,Hh),flags=cv2.INTER_LINEAR)
    if a.max()>0.01:
        c=cv2.GaussianBlur(cv2.warpPerspective(rgb,M,(W,Hh),flags=cv2.INTER_LINEAR),(0,0),0.7)
        lum=cv2.cvtColor(np.clip(F,0,255).astype(np.uint8),cv2.COLOR_BGR2GRAY).astype(np.float32)+4
        base=cv2.GaussianBlur(lum,(0,0),14)
        detail=np.clip(lum/cv2.GaussianBlur(lum,(0,0),3),0.6,1.5)**1.0      # dirt streaks through the decal
        light=0.9*np.clip(base/118.0,0.55,1.35)**0.7                             # hood shading (118 = hood lum at ref)
        hood=cv2.GaussianBlur(F,(0,0),6)
        dec=c*(light*detail)[...,None]
        dec=dec*0.8+hood*0.2                                               # dust film
        aa=(cv2.GaussianBlur(a,(0,0),0.8)*0.92)[...,None]
        F=F*(1-aa)+dec*aa
    out8=np.clip(F,0,255).astype(np.uint8)
    if enc: enc.stdin.write(out8.tobytes())
    else: cv2.imwrite(f'comp_{i:03d}.png',out8)
if enc: enc.stdin.close(); enc.wait()
