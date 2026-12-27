#include <stdlib.h>
#include <math.h>
#include <string.h>
/* winding along axis z of permuted coords; g[nx*ny*(nz+1)] accumulates */
void wind(const float*t,long n,int nx,int ny,int nz,short*g){
 for(long i=0;i<n;i++){const float*p=t+i*9;double ax=p[0],ay=p[1],az=p[2],bx=p[3],by=p[4],bz=p[5],cx=p[6],cy=p[7],cz=p[8];
  double d=(bx-ax)*(cy-ay)-(by-ay)*(cx-ax);if(fabs(d)<1e-12)continue;int s=d>0?1:-1;
  int x0=ceil(fmin(ax,fmin(bx,cx))),x1=floor(fmax(ax,fmax(bx,cx))),y0=ceil(fmin(ay,fmin(by,cy))),y1=floor(fmax(ay,fmax(by,cy)));
  if(x0<0)x0=0;if(y0<0)y0=0;if(x1>=nx)x1=nx-1;if(y1>=ny)y1=ny-1;
  for(int y=y0;y<=y1;y++)for(int x=x0;x<=x1;x++){double w0=((bx-x)*(cy-y)-(by-y)*(cx-x))/d,w1=((cx-x)*(ay-y)-(cy-y)*(ax-x))/d,w2=1-w0-w1;if(w0<0||w1<0||w2<0)continue;
   double z=w0*az+w1*bz+w2*cz;int k=(int)ceil(z);if(k<0)k=0;if(k>nz)k=nz;g[((long)x*ny+y)*(nz+1)+k]+=s;}}
 for(long c=0;c<(long)nx*ny;c++){short a=0;short*q=g+c*(nz+1);for(int k=0;k<=nz;k++){a+=q[k];q[k]=a;}}
}
