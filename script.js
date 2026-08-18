const $=id=>document.getElementById(id),fileInput=$("fileInput"),processBtn=$("processBtn"),downloadBtn=$("downloadBtn"),clearBtn=$("clearBtn"),statusText=$("status"),uploadArea=$("uploadArea"),previewGrid=$("previewGrid"),progressWrap=$("progressWrap"),progressBar=$("progressBar");
let items=[],processing=false;

fileInput.addEventListener("change",e=>{addFiles(e.target.files);fileInput.value=""});
["dragenter","dragover"].forEach(n=>uploadArea.addEventListener(n,e=>{e.preventDefault();uploadArea.classList.add("dragging")}));
["dragleave","drop"].forEach(n=>uploadArea.addEventListener(n,e=>{e.preventDefault();uploadArea.classList.remove("dragging")}));
uploadArea.addEventListener("drop",e=>addFiles(e.dataTransfer.files));

function addFiles(list){
  if(processing)return;
  const keys=new Set(items.map(x=>fileKey(x.file)));
  [...list].filter(f=>f.type.startsWith("image/")).forEach(file=>{const key=fileKey(file);if(!keys.has(key)){items.push({file,sourceUrl:URL.createObjectURL(file),resultBlob:null,resultUrl:null,error:null});keys.add(key)}});
  render();updateControls();
}
function fileKey(f){return `${f.name}-${f.size}-${f.lastModified}`}
function render(){
  previewGrid.replaceChildren();
  items.forEach((item,index)=>{
    const card=document.createElement("article");card.className="preview-card";
    const wrap=document.createElement("div");wrap.className="image-wrap";
    const img=document.createElement("img");img.src=item.resultUrl||item.sourceUrl;img.alt=`Prévia de ${item.file.name}`;wrap.append(img);
    const info=document.createElement("div");info.className="preview-info";
    const name=document.createElement("div");name.className="file-name";name.title=item.file.name;name.textContent=item.file.name;
    const state=document.createElement("div");state.className="item-status";state.textContent=item.error?"Falha ao processar":item.resultBlob?"Pronta para baixar ✓":"Aguardando";info.append(name,state);
    if(item.resultBlob){const link=document.createElement("a");link.className="btn btn-sm btn-outline-dark w-100";link.href=item.resultUrl;link.download=outputName(item.file.name);link.textContent="Baixar PNG";info.append(link)}
    else if(!processing){const btn=document.createElement("button");btn.className="btn btn-sm btn-outline-danger w-100";btn.textContent="Remover da fila";btn.onclick=()=>removeItem(index);info.append(btn)}
    card.append(wrap,info);previewGrid.append(card);
  });
}
function removeItem(i){release(items[i]);items.splice(i,1);render();updateControls()}
function updateControls(){const done=items.filter(x=>x.resultBlob).length,pending=items.length-done;document.body.classList.toggle("has-items",items.length>0);processBtn.disabled=processing||!pending;clearBtn.disabled=processing||!items.length;downloadBtn.hidden=!done;if(!processing)statusText.textContent=items.length?`${items.length} imagem(ns) na fila${done?` • ${done} processada(s)`:""}`:"Nenhuma imagem selecionada"}

processBtn.addEventListener("click",async()=>{
  const queue=items.filter(x=>!x.resultBlob);if(!queue.length||processing)return;processing=true;progressWrap.hidden=false;updateControls();render();let done=0;
  for(let i=0;i<queue.length;i++){
    const item=queue[i];statusText.textContent=`Processando ${i+1} de ${queue.length}: ${item.file.name}`;
    try{item.resultBlob=await removeBackground(item.file);item.resultUrl=URL.createObjectURL(item.resultBlob);item.error=null;done++}catch(error){item.error=error}
    const percent=Math.round((i+1)/queue.length*100);progressBar.style.width=`${percent}%`;progressBar.textContent=`${percent}%`;render();await new Promise(r=>setTimeout(r,0));
  }
  processing=false;statusText.textContent=`${done} de ${queue.length} imagem(ns) processada(s) ✅`;updateControls();
});

clearBtn.addEventListener("click",()=>{items.forEach(release);items=[];progressWrap.hidden=true;progressBar.style.width="0%";progressBar.textContent="0%";render();updateControls()});
downloadBtn.addEventListener("click",async()=>{
  const done=items.filter(x=>x.resultBlob);if(!done.length)return;downloadBtn.disabled=true;statusText.textContent=`Baixando ${done.length} PNG(s)...`;
  const used=new Set();
  for(const item of done){triggerDownload(item.resultBlob,uniqueName(outputName(item.file.name),used));await new Promise(resolve=>setTimeout(resolve,250))}
  statusText.textContent=`${done.length} PNG(s) enviado(s) para download ✅`;downloadBtn.disabled=false;
});

async function removeBackground(file){
  const image=await loadImage(file),temp=document.createElement("canvas");temp.width=image.naturalWidth;temp.height=image.naturalHeight;
  const tctx=temp.getContext("2d",{willReadFrequently:true});tctx.drawImage(image,0,0);const imageData=tctx.getImageData(0,0,temp.width,temp.height),data=imageData.data;
  for(let i=0;i<data.length;i+=4){const light=Math.min(data[i],data[i+1],data[i+2]);if(light>220)data[i+3]=Math.round(255*(255-light)/35)}
  tctx.putImageData(imageData,0,0);const out=document.createElement("canvas");out.width=1920;out.height=1080;const ctx=out.getContext("2d"),scale=Math.min(out.width/image.naturalWidth,out.height/image.naturalHeight),w=image.naturalWidth*scale,h=image.naturalHeight*scale;ctx.drawImage(temp,(out.width-w)/2,(out.height-h)/2,w,h);return canvasBlob(out);
}
function loadImage(file){return new Promise((resolve,reject)=>{const img=new Image(),url=URL.createObjectURL(file);img.onload=()=>{URL.revokeObjectURL(url);resolve(img)};img.onerror=()=>{URL.revokeObjectURL(url);reject(new Error("Imagem inválida"))};img.src=url})}
function canvasBlob(canvas){return new Promise((resolve,reject)=>canvas.toBlob(blob=>blob?resolve(blob):reject(new Error("Falha ao exportar")),"image/png"))}
function outputName(name){return `${name.replace(/\.[^/.]+$/,"")}-sem-fundo.png`}
function uniqueName(name,used){let candidate=name,n=2;while(used.has(candidate))candidate=name.replace(/\.png$/i,`-${n++}.png`);used.add(candidate);return candidate}
function triggerDownload(blob,name){const url=URL.createObjectURL(blob),a=document.createElement("a");a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function release(item){if(item.sourceUrl)URL.revokeObjectURL(item.sourceUrl);if(item.resultUrl)URL.revokeObjectURL(item.resultUrl)}
window.addEventListener("beforeunload",()=>items.forEach(release));
