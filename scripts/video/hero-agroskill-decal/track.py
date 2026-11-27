import cv2,numpy as np,json,sys
src=sys.argv[1]; REF=int(sys.argv[2]); out=sys.argv[3]
hood=np.float32([[930,225],[1720,215],[1720,325],[930,330]])   # name + 38SX on the hood
cap=cv2.VideoCapture(src); frames=[]
while True:
    ok,f=cap.read()
    if not ok: break
    frames.append(cv2.cvtColor(f,cv2.COLOR_BGR2GRAY))
N=len(frames); sift=cv2.SIFT_create(4000)
def mask_for(H,shape):
    m=np.zeros(shape,np.uint8); p=cv2.perspectiveTransform(hood[None],H)[0]
    cv2.fillConvexPoly(m,p.astype(np.int32),255); return cv2.dilate(m,np.ones((15,15),np.uint8))
bf=cv2.BFMatcher()
def match(a,ma,b,mb):
    ka,da=sift.detectAndCompute(a,ma); kb,db=sift.detectAndCompute(b,mb)
    if da is None or db is None or len(ka)<8 or len(kb)<8: return None,0
    ms=[m for m,n in bf.knnMatch(da,db,k=2) if m.distance<0.75*n.distance]
    if len(ms)<8: return None,0
    pa=np.float32([ka[m.queryIdx].pt for m in ms]); pb=np.float32([kb[m.trainIdx].pt for m in ms])
    A,inl=cv2.estimateAffine2D(pa,pb,ransacReprojThreshold=1.5,maxIters=5000); H=None if A is None else np.vstack([A,[0,0,1]])
    return H,int(inl.sum()) if inl is not None else 0
Hs=[None]*N; Hs[REF]=np.eye(3); inls=[0]*N
refmask=mask_for(np.eye(3),frames[0].shape)
for step in (1,-1):
    t=REF
    while 0<=t+step<N:
        n=t+step
        Hp,ip=match(frames[t],mask_for(Hs[t],frames[t].shape),frames[n],mask_for(Hs[t],frames[n].shape))
        if Hp is None: print('lost at',n); break
        Hc=Hp@Hs[t]
        # drift correction: direct match to the reference when it is strong
        Hd,idd=match(frames[REF],refmask,frames[n],mask_for(Hc,frames[n].shape))
        if Hd is not None and idd>=40:
            c0=cv2.perspectiveTransform(np.float32([[[1018,250],[1422,250],[1422,300],[1018,300]]]),Hc)
            c1=cv2.perspectiveTransform(np.float32([[[1018,250],[1422,250],[1422,300],[1018,300]]]),Hd)
            if np.abs(c0-c1).max()<15: Hc=Hd
        Hs[n]=Hc; inls[n]=max(ip,0); t=n
json.dump({'H':[h.tolist() if h is not None else None for h in Hs],'inl':inls},open(out,'w'))
q=np.float32([[[1018,250],[1422,250],[1422,300],[1018,300]]])
for i in range(0,N,12):
    if Hs[i] is not None: print(i,inls[i],cv2.perspectiveTransform(q,Hs[i])[0].round().astype(int).tolist())
