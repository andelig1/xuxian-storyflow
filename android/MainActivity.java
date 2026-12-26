package app.xuxian.storyflow;
import android.app.Activity;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.*;
import android.widget.Toast;
import java.io.*;
import java.nio.charset.StandardCharsets;

public class MainActivity extends Activity {
    private WebView web;
    private ValueCallback<Uri[]> picker;
    private String pending;
    private static final String HOME="https://appassets.androidplatform.net/index.html";

    @Override public void onCreate(Bundle state){
        super.onCreate(state);
        web=new WebView(this);
        setContentView(web);
        WebSettings s=web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setAllowFileAccess(false);
        s.setAllowContentAccess(true);
        s.setBlockNetworkLoads(true);
        web.setWebViewClient(new WebViewClient(){
            @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest req){return true;}
            @Override public WebResourceResponse shouldInterceptRequest(WebView v,WebResourceRequest req){
                if(HOME.equals(req.getUrl().toString()))try{
                    return new WebResourceResponse("text/html","UTF-8",getAssets().open("index.html"));
                }catch(IOException ignored){}
                return new WebResourceResponse("text/plain","UTF-8",null);
            }
        });
        web.setWebChromeClient(new WebChromeClient(){
            @Override public boolean onShowFileChooser(WebView v,ValueCallback<Uri[]> callback,FileChooserParams params){
                if(picker!=null)picker.onReceiveValue(null);
                picker=callback;
                try{startActivityForResult(new Intent(Intent.ACTION_OPEN_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType("*/*"),1);}
                catch(Exception e){picker.onReceiveValue(null);picker=null;notice("无法打开文件选择器");}
                return true;
            }
        });
        final android.util.AtomicFile store=new android.util.AtomicFile(new File(getFilesDir(),"projects.json"));
        web.addJavascriptInterface(new Object(){
            @JavascriptInterface public String readLibrary(){
                try{return new String(store.readFully(),StandardCharsets.UTF_8);}
                catch(FileNotFoundException missing){return "";}
                catch(IOException e){return "invalid";}
            }
            @JavascriptInterface public boolean saveLibrary(String data){
                FileOutputStream out=null;
                try{
                    out=store.startWrite();
                    out.write(data.getBytes(StandardCharsets.UTF_8));
                    store.finishWrite(out);
                    return true;
                }catch(IOException e){store.failWrite(out);return false;}
            }
            @JavascriptInterface public void exportJson(String name,String json){
                runOnUiThread(()->{
                    pending=json;
                    try{startActivityForResult(new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE)
                        .setType("application/json").putExtra(Intent.EXTRA_TITLE,name.replace('/','_')+".json"),2);}
                    catch(Exception e){pending=null;notice("无法创建文件");}
                });
            }
        },"Xuxian");
        web.loadUrl(HOME);
    }
    void notice(String message){Toast.makeText(this,message,Toast.LENGTH_LONG).show();}
    @Override protected void onActivityResult(int code,int result,Intent data){
        super.onActivityResult(code,result,data);
        Uri uri=result==RESULT_OK&&data!=null?data.getData():null;
        if(code==1&&picker!=null){
            picker.onReceiveValue(uri==null?null:new Uri[]{uri});picker=null;
        }
        if(code==2){
            String json=pending;pending=null;
            if(uri==null)return;
            if(json==null){notice("请重新导出");return;}
            new Thread(()->{
                try(OutputStream out=getContentResolver().openOutputStream(uri,"wt")){
                    out.write(json.getBytes(StandardCharsets.UTF_8));
                }catch(Exception e){runOnUiThread(()->notice("导出失败，请重新选择位置"));return;}
                runOnUiThread(()->notice("项目已导出"));
            }).start();
        }
    }
    @Override public void onBackPressed(){
        web.evaluateJavascript("(()=>{let d=[...document.querySelectorAll('dialog[open]')].pop();if(d===dlg&&$('boardPicker'))closePicker();else if(d)d.close();else if($('cardFloat'))hideFloat();else if(pick)cancelPick();else if(document.body.classList.contains('open'))drawer(false);else if(!$('cardOptions').hidden)$('cardOptions').hidden=true;else if(mode==='link')setMode('pointer');else return false;return true})()",v->{if(!"true".equals(v))moveTaskToBack(true);});
    }
}
