using System;
using System.Threading.Tasks;

public static class RenderGold {
    static float Clamp(float x,float a,float b){return Math.Max(a,Math.Min(b,x));}
    static float Smooth(float a,float b,float x){float t=Clamp((x-a)/(b-a),0,1);return t*t*(3-2*t);}
    static float Height(float d){float t=Clamp(d/48f,0,1);return 39f*(float)Math.Sqrt(Math.Max(0,1-(1-t)*(1-t)));}
    static void SmoothHeight(float[] a,int w,int h) {
        float[] b=new float[a.Length];const int r=4,span=2*r+1;
        for(int pass=0;pass<3;pass++){
            for(int y=0;y<h;y++){
                float sum=0;
                for(int x=-r;x<w;x++){
                    if(x+r<w&&x+r>=0)sum+=a[y*w+x+r];
                    if(x-r-1>=0)sum-=a[y*w+x-r-1];
                    if(x>=0)b[y*w+x]=sum/span;
                }
            }
            for(int x=0;x<w;x++){
                float sum=0;
                for(int y=-r;y<h;y++){
                    if(y+r<h&&y+r>=0)sum+=b[(y+r)*w+x];
                    if(y-r-1>=0)sum-=b[(y-r-1)*w+x];
                    if(y>=0)a[y*w+x]=sum/span;
                }
            }
        }
    }
    static void RoundMask(byte[] mask,int w,int h) {
        float[] a=new float[w*h],b=new float[w*h];
        for(int i=0;i<a.Length;i++)a[i]=mask[i*4+3]/255f;
        const int radius=16,span=radius*2+1;
        for(int pass=0;pass<3;pass++) {
            for(int y=0;y<h;y++){
                float sum=0;
                for(int x=-radius;x<w;x++){
                    if(x+radius<w&&x+radius>=0)sum+=a[y*w+x+radius];
                    if(x-radius-1>=0)sum-=a[y*w+x-radius-1];
                    if(x>=0)b[y*w+x]=sum/span;
                }
            }
            for(int x=0;x<w;x++){
                float sum=0;
                for(int y=-radius;y<h;y++){
                    if(y+radius<h&&y+radius>=0)sum+=b[(y+radius)*w+x];
                    if(y-radius-1>=0)sum-=b[(y-radius-1)*w+x];
                    if(y>=0)a[y*w+x]=sum/span;
                }
            }
        }
        for(int i=0;i<a.Length;i++)mask[i*4+3]=(byte)(Smooth(.46f,.54f,a[i])*255);
    }
    static void Transform(float[] f,float[] d,int n) {
        int[] v=new int[n];float[] z=new float[n+1];int k=0;
        v[0]=0;z[0]=-1e20f;z[1]=1e20f;
        for(int q=1;q<n;q++){
            float s;
            do {
                int p=v[k];s=((f[q]+q*q)-(f[p]+p*p))/(2f*(q-p));
                if(s<=z[k])k--;else break;
            } while(k>=0);
            k++;v[k]=q;z[k]=s;z[k+1]=1e20f;
        }
        k=0;
        for(int q=0;q<n;q++){while(z[k+1]<q)k++;float a=q-v[k];d[q]=a*a+f[v[k]];}
    }
    static readonly float[] Stops={-1,-.84f,-.66f,-.52f,-.39f,-.23f,-.03f,.09f,.20f,.34f,.46f,.57f,.69f,.83f,1};
    static readonly int[] Gold={0x58300c,0xc17b20,0xf2bd50,0x71400d,0x4c2909,0xc78720,0xf5bf45,0x875013,0xb87516,0xffda75,0xffefaf,0xfff4cd,0x9d5c12,0xe4a73b,0xffdc80};
    static float[] Environment(float rx,float ry,float rz) {
        float y=Clamp(ry+rx*.085f,-1,1);int j=0;
        while(j<Stops.Length-2&&y>Stops[j+1])j++;
        float t=Smooth(Stops[j],Stops[j+1],y);
        int a=Gold[j],b=Gold[j+1];
        float r=((a>>16)&255)*(1-t)+((b>>16)&255)*t;
        float g=((a>>8)&255)*(1-t)+((b>>8)&255)*t;
        float bl=(a&255)*(1-t)+(b&255)*t;
        float panel=(1-Smooth(.05f,.11f,Math.Abs(rx+.42f+ry*.20f)))*Smooth(-.5f,.3f,rz);
        float narrow=(1-Smooth(.012f,.036f,Math.Abs(rx-.61f+ry*.16f)))*Smooth(-.5f,.2f,rz);
        float light=Clamp(panel*.72f+narrow*.72f,0,.9f);
        return new float[]{r+(255-r)*light,g+(245-g)*light,bl+(202-bl)*light};
    }
    public static byte[] Render(byte[] mask,int w,int h) {
        RoundMask(mask,w,h);
        int count=w*h,max=Math.Max(w,h);
        float[] field=new float[count],f=new float[max],d=new float[max];
        for(int y=0;y<h;y++){
            for(int x=0;x<w;x++)f[x]=mask[(y*w+x)*4+3]>120?1e8f:0;
            Transform(f,d,w);for(int x=0;x<w;x++)field[y*w+x]=d[x];
        }
        for(int x=0;x<w;x++){
            for(int y=0;y<h;y++)f[y]=field[y*w+x];
            Transform(f,d,h);for(int y=0;y<h;y++)field[y*w+x]=(float)Math.Sqrt(d[y]);
        }
        float[] heights=new float[count];
        for(int i=0;i<count;i++)heights[i]=Height(field[i]);
        SmoothHeight(heights,w,h);
        byte[] result=new byte[count*4];
        Parallel.For(1,h-1,y=>{
            for(int x=1;x<w-1;x++){
                int i=y*w+x;byte alpha=mask[i*4+3];if(alpha==0)continue;
                float edge=field[i];
                float dx=(heights[i+1]-heights[i-1])*.5f,dy=(heights[i+w]-heights[i-w])*.5f;
                float wrinkle=((float)Math.Sin(x*.34+y*.21)+(float)Math.Sin(x*.13-y*.27)*.35f)*(float)Math.Exp(-edge/6f)*.065f;
                dx+=wrinkle;dy+=wrinkle*.65f;
                float norm=1f/(float)Math.Sqrt(dx*dx+dy*dy+1);
                float nx=-dx*norm,ny=dy*norm,nz=norm;
                float rx=2*nz*nx,ry=2*nz*ny,rz=2*nz*nz-1;
                float[] col=Environment(rx,ry,rz);
                float rim=1-Smooth(.3f,2.1f,edge);
                float seam=(1-Smooth(.4f,1.4f,Math.Abs(edge-3.4f)))*.40f;
                float grain=(((x*73856093)^(y*19349663))&255)/255f*.028f-.014f;
                float shade=(1-rim*.55f+seam)*(1+grain);
                int k=i*4;
                result[k]=(byte)Clamp(col[2]*shade,0,255);
                result[k+1]=(byte)Clamp(col[1]*shade,0,255);
                result[k+2]=(byte)Clamp(col[0]*shade,0,255);
                result[k+3]=alpha;
            }
        });
        return result;
    }
}
