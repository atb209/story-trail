/* Bible text files (BSB.json, KJV.json) come from github.com/scrollmapper/bible_databases, folder formats/json. */
const dir=(process.env.BIBLE_DIR||"/home/claude/bible/db/formats/json")+"/";
const T={BSB:require(dir+"BSB.json"),KJV:require(dir+"KJV.json")};
const bookName=(b)=>{b=b.replace(/^1 /,"I ").replace(/^2 /,"II ").replace(/^3 /,"III ");return ({"Psalm":"Psalms"})[b]||b;};
function get(tr,ref){const m=/^(.+) (\d+):(\d+)(?:-(\d+))?$/.exec(ref);const B=T[tr].books.find(x=>x.name===bookName(m[1]));if(!B)throw new Error("book "+m[1]);const out=[];for(let v=+m[3];v<=+(m[4]||m[3]);v++)out.push(B.chapters[+m[2]-1].verses[v-1].text.trim());return out.join(" ").replace(/\s+/g," ").trim();}
module.exports={get,bookName,T};
if(require.main===module){const refs=process.argv.slice(2).join(" ").split(";").map(s=>s.trim()).filter(Boolean);
refs.forEach(r=>{["BSB","KJV"].forEach(tr=>{const t=get(tr,r);console.log(tr[0]+" "+r+" ["+t.split(" ").length+"] "+t);});});}
