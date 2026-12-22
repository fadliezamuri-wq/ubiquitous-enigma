# Keluarkan cetakan sebenar daripada foto mug: ratakan cahaya, luruskan, jadikan topeng alfa.
import sys, numpy as np
from PIL import Image
from scipy import ndimage as nd
im=Image.open(sys.argv[1]).convert('RGB'); k=im.size[0]/1500
a=np.asarray(im.crop([int(v*k) for v in (375,790,1160,1620)]).resize((1570,1660),Image.LANCZOS)).astype(float)
R=nd.gaussian_filter(a[...,0],1.6)
bg=nd.gaussian_filter(nd.percentile_filter(R[::8,::8],85,size=21),3); bg=nd.zoom(bg,8,order=1)[:R.shape[0],:R.shape[1]]
bg=np.pad(bg,((0,R.shape[0]-bg.shape[0]),(0,R.shape[1]-bg.shape[1])),mode='edge')
loc=nd.gaussian_filter(nd.maximum_filter(R,45),12)
q=R/np.minimum(loc,bg*1.25)
al=np.clip((0.72-q)/0.12+.5,0,1)
al=np.clip((nd.gaussian_filter(al,2.2)-.5)*3+.5,0,1)
lab,n=nd.label(al>.4); sz=nd.sum(al>.4,lab,range(n+1)); al*=(sz[lab]>60)|(lab==0)
# hanya cakera cetakan
yy,xx=np.mgrid[:al.shape[0],:al.shape[1]]
cx,cy,rx,ry=[float(v) for v in sys.argv[3:7]] if len(sys.argv)>6 else (803,822,795,832)
al*=((xx-cx)/rx)**2+((yy-cy)/ry)**2<1
# lurus: putar 1.9°, elips → bulatan
S=1400; t=np.deg2rad(1.9); u,v=np.meshgrid((np.arange(S)-S/2)/(S/2),(np.arange(S)-S/2)/(S/2))
X=cx+(u*np.cos(t)-v*np.sin(t))*rx; Y=cy+(u*np.sin(t)+v*np.cos(t))*ry
m=nd.map_coordinates(al,[Y,X],order=1)
# silau tingkap memadam hiasan di kiri atas: isi dengan cerminan hiasan kanan atas
def bahagian(img, dalam):
    lab,n=nd.label(img>.3); ix=range(1,n+1); keep=np.zeros(n+1,bool)
    for i,(c,o) in enumerate(zip(nd.center_of_mass(img>.3,lab,ix),nd.find_objects(lab)),1): keep[i]=dalam(c[1],c[0],o)
    return nd.binary_dilation(keep[lab],iterations=3)
kotak=lambda x,y,o: 60<x<300 and 60<y<430
f=m[:,::-1]; f=f*bahagian(f,lambda x,y,o: 60<x<300 and 60<y<425 and o[0].stop<440 and o[1].stop<330)
m=np.maximum(m*~bahagian(m,kotak),f)
out=np.zeros((S,S,4),np.uint8); out[...,3]=(m*255).astype(np.uint8)
Image.fromarray(out).save(sys.argv[2])
Image.fromarray((255-out[...,3])).save(sys.argv[2].replace('.png','_semak.jpg'))
