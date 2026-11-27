import cv2,numpy as np,json
cap=cv2.VideoCapture('C:/Projects/asogepes_webapp_2/public/videos/hero_mobile.mp4'); fr=[]
while True:
    ok,f=cap.read()
    if not ok: break
    fr.append(cv2.cvtColor(f,cv2.COLOR_BGR2GRAY))
REF=120; hood=np.float32([[0,280],[720,280],[720,415],[0,415]])
q=np.float32([[[160,308],[410,308],[410,362],[160,362]]])   # decal box
lk=dict(winSize=(31,31),maxLevel=4,criteria=(cv2.TERM_CRITERIA_EPS|cv2.TERM_CRITERIA_COUNT,40,0.01))
Hs={REF:np.eye(3)}; info={}
for step in (1,-1):
    t=REF
    while 0<=t+step<len(fr):
        n=t+step; m=np.zeros_like(fr[t]); p=cv2.perspectiveTransform(hood[None],Hs[t])[0]
        cv2.fillConvexPoly(m,p.astype(np.int32),255); m=cv2.erode(m,np.ones((9,9)))
        pts=cv2.goodFeaturesToTrack(fr[t],1500,0.005,6,mask=m)
        if pts is None or len(pts)<30: print('few',n); break
        p1,st,_=cv2.calcOpticalFlowPyrLK(fr[t],fr[n],pts,None,**lk); pb,st2,_=cv2.calcOpticalFlowPyrLK(fr[n],fr[t],p1,None,**lk)
        ok=(st[:,0]==1)&(st2[:,0]==1)&(np.linalg.norm(pts-pb,axis=2)[:,0]<0.7)
        if ok.sum()<25: print('lost',n,ok.sum()); break
        H,inl=cv2.findHomography(pts[ok],p1[ok],cv2.RANSAC,1.0); r=inl.sum()/ok.sum()
        Hs[n]=H@Hs[t]; info[n]=(int(inl.sum()),round(float(r),2)); t=n
json.dump({str(k):v.tolist() for k,v in Hs.items()},open('mob_H.json','w'))
for i in sorted(Hs):
    if i%6==0: print(i,info.get(i),cv2.perspectiveTransform(q,Hs[i])[0].round().astype(int).tolist())
