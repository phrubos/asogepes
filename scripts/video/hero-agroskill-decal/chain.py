import cv2,numpy as np,json,sys
src,direct,out,START=sys.argv[1],sys.argv[2],sys.argv[3],int(sys.argv[4])
D={int(k):np.array(v['H']) for k,v in json.load(open(direct)).items() if v['inl']>=90}
cap=cv2.VideoCapture(src); frames=[]
while True:
    ok,f=cap.read()
    if not ok: break
    frames.append(cv2.cvtColor(f,cv2.COLOR_BGR2GRAY))
N=len(frames); W,Hh=frames[0].shape[1],frames[0].shape[0]
q=np.float32([[[1018,250],[1422,250],[1422,300],[1018,300]]])
Hs={i:D[i] for i in D if i<=START}
lk=dict(winSize=(31,31),maxLevel=4,criteria=(cv2.TERM_CRITERIA_EPS|cv2.TERM_CRITERIA_COUNT,40,0.01))
def region(H,pad):
    p=cv2.perspectiveTransform(q,H)[0]; c=p.mean(0); p=c+(p-c)*[1+pad,1+pad*6]  # grow, more vertically
    m=np.zeros((Hh,W),np.uint8); cv2.fillConvexPoly(m,p.astype(np.int32),255); return m
t=START
while t+1<N:
    a,b=frames[t],frames[t+1]
    m=region(Hs[t],0.35)
    pts=cv2.goodFeaturesToTrack(a,1500,0.005,5,mask=m)
    fb=False
    if pts is None or len(pts)<60:
        p=cv2.perspectiveTransform(q,Hs[t])[0]; y0=int(p[:,1].min()-30); y1=int(p[:,1].max()+30); x0=int(max(p[:,0].min()-500,0))
        m=np.zeros_like(a); m[y0:y1,x0:]=255; pts=cv2.goodFeaturesToTrack(a,1500,0.005,5,mask=m); fb=True
    p1,st,_=cv2.calcOpticalFlowPyrLK(a,b,pts,None,**lk)
    p0b,st2,_=cv2.calcOpticalFlowPyrLK(b,a,p1,None,**lk)
    ok=(st[:,0]==1)&(st2[:,0]==1)&(np.linalg.norm(pts-p0b,axis=2)[:,0]<0.7)
    if ok.sum()<15: print('lost',t,ok.sum()); break
    if fb:
        A,inl=cv2.estimateAffinePartial2D(pts[ok],p1[ok],ransacReprojThreshold=1.0); H=np.vstack([A,[0,0,1]])
    else:
        H,inl=cv2.findHomography(pts[ok],p1[ok],cv2.RANSAC,1.0)
    Hs[t+1]=H@Hs[t]; t+=1
    if t%15==0 or fb and t%5==0: print(t,'fb' if fb else '',int(inl.sum()),cv2.perspectiveTransform(q,Hs[t])[0].round().astype(int).tolist())
json.dump({str(k):v.tolist() for k,v in Hs.items()},open(out,'w'))
print('frames with H:',len(Hs),min(Hs),max(Hs))
