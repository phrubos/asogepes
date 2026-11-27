import cv2,numpy as np,json,sys
src,REF,prior,out=sys.argv[1],int(sys.argv[2]),sys.argv[3],sys.argv[4]
P=json.load(open(prior))['H']
cap=cv2.VideoCapture(src); frames=[]
while True:
    ok,f=cap.read()
    if not ok: break
    frames.append(cv2.cvtColor(f,cv2.COLOR_BGR2GRAY))
q=np.float32([[[1018,250],[1422,250],[1422,300],[1018,300]]])
sift=cv2.SIFT_create(0,3,0.02); bf=cv2.BFMatcher()
clahe=cv2.createCLAHE(2.0,(8,8))
ref=clahe.apply(frames[REF]); m=np.zeros_like(ref); m[232:318,1000:1440]=255
kr,dr=sift.detectAndCompute(ref,m); print('ref kp',len(kr))
res={}
for i in range(len(frames)):
    H0=np.array(P[i]) if P[i] is not None else None
    if H0 is None: continue
    p=cv2.perspectiveTransform(q,H0)[0]; x0,y0=p.min(0)-[160,70]; x1,y1=p.max(0)+[160,70]
    g=clahe.apply(frames[i]); mm=np.zeros_like(g); mm[int(max(y0,0)):int(max(y1,0)),int(max(x0,0)):int(max(x1,0))]=255
    if mm.sum()==0: continue
    kf,df=sift.detectAndCompute(g,mm)
    if df is None or len(kf)<10: continue
    ms=[a for a,b in bf.knnMatch(dr,df,k=2) if a.distance<0.8*b.distance]
    if len(ms)<10: continue
    pa=np.float32([kr[a.queryIdx].pt for a in ms]); pb=np.float32([kf[a.trainIdx].pt for a in ms])
    H,inl=cv2.findHomography(pa,pb,cv2.RANSAC,2.5)
    if H is None: continue
    res[i]={'H':H.tolist(),'inl':int(inl.sum())}
json.dump(res,open(out,'w'))
for i in range(0,len(frames),15):
    if str(i) in json.loads(json.dumps(res)) or i in res:
        r=res[i]; print(i,r['inl'],cv2.perspectiveTransform(q,np.array(r['H']))[0].round().astype(int).tolist())
    else: print(i,'-')
