import cv2,numpy as np
cap=cv2.VideoCapture('C:/Projects/asogepes_webapp_2/public/videos/hero_background_optimized.mp4'); cap.set(1,96); ok,f=cap.read()
cv2.imwrite('ref96.png',f)
x0,y0,x1,y1=990,230,1440,320; c=f[y0:y1,x0:x1].copy()
b,g,r=[c[:,:,i].astype(int) for i in range(3)]
red=((r-np.maximum(g,b))>38)
lum=cv2.cvtColor(c,cv2.COLOR_BGR2GRAY)
th=cv2.morphologyEx(lum,cv2.MORPH_TOPHAT,cv2.getStructuringElement(cv2.MORPH_ELLIPSE,(15,15)))
bright=th>14
green=((g-np.maximum(r,b))>12)
m=(red|bright|green).astype(np.uint8)*255
box=np.zeros_like(m); cv2.rectangle(box,(1018-x0-6,249-y0),(1420-x0,299-y0),255,-1)   # only inside the old name area, not the 3
m=cv2.bitwise_and(m,box); m=cv2.morphologyEx(m,cv2.MORPH_CLOSE,np.ones((3,3),np.uint8)); m=cv2.dilate(m,np.ones((5,5),np.uint8))
cv2.imwrite('plate_mask.png',m)
out=cv2.inpaint(c,m,6,cv2.INPAINT_TELEA)
big=lambda im:cv2.resize(im,None,fx=2,fy=2,interpolation=cv2.INTER_CUBIC)
mm=cv2.cvtColor(m,cv2.COLOR_GRAY2BGR)
cv2.imwrite('plate_try.png',np.vstack([big(c),big(mm),big(out)]))
cv2.imwrite('plate_telea.png',out)
