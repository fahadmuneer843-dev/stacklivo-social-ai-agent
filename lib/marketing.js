import { query } from './db';
import { generateCaptions } from './gemini';

export const WEEKLY_TOPICS = [
  { day:'Monday', topic:'Website for Multan businesses: why a professional website brings Google customers, with Stacklivo Solution services and a soft WhatsApp CTA' },
  { day:'Tuesday', topic:'Mobile app development in Multan for shops, clinics, academies and service businesses' },
  { day:'Wednesday', topic:'AI chatbot for business websites and WhatsApp inquiries: answer common questions faster, without fake claims' },
  { day:'Thursday', topic:'UI/UX design tips for Pakistani businesses: clean mobile-first pages that make customers trust your brand' },
  { day:'Friday', topic:'Local Multan business spotlight angle: restaurants, salons, clinics and boutiques can take bookings and orders online' },
  { day:'Saturday', topic:'Software for daily business work: billing, records, admin panels and custom dashboards by Stacklivo Solution' },
  { day:'Sunday', topic:'Founder note from Fahad Muneer in Multan: building websites, apps and AI tools for growing businesses' },
];

const pad=n=>String(n).padStart(2,'0');
export function pktParts(date=new Date()){
  const d=new Date(date.getTime()+5*60*60*1000);
  return {date:`${d.getUTCFullYear()}-${pad(d.getUTCMonth()+1)}-${pad(d.getUTCDate())}`, day:d.getUTCDay(), minutes:d.getUTCHours()*60+d.getUTCMinutes(), base:d};
}
function addDays(dateStr,days){ const d=new Date(`${dateStr}T00:00:00Z`); d.setUTCDate(d.getUTCDate()+days); return d.toISOString().slice(0,10); }
function weekday(dateStr){ return new Date(`${dateStr}T00:00:00Z`).getUTCDay(); }
function scheduledUtc(dateStr,time){ const [h,m]=time.split(':').map(Number); return new Date(Date.UTC(...dateStr.split('-').map((v,i)=>i===1?v-1:Number(v)),h-5,m)); }
export async function logMarketing(message,level='info'){ try{ await query('INSERT INTO marketing_logs (level,message) VALUES (?,?)',[level,String(message).slice(0,2000)]); }catch{} }
export async function getSettings(){
  await query("INSERT IGNORE INTO marketing_settings (id,enabled,posting_time,platform,timezone) VALUES (1,1,'19:00','both','Asia/Karachi')");
  const rows=await query('SELECT * FROM marketing_settings WHERE id=1');
  const s=rows[0]||{}; return {enabled:Boolean(s.enabled),posting_time:s.posting_time||'19:00',platform:s.platform||'both',timezone:s.timezone||'Asia/Karachi',updated_at:s.updated_at||null};
}
export async function updateSettings(input){
  const current=await getSettings();
  const enabled=input.enabled===undefined?current.enabled:Boolean(input.enabled);
  const posting_time=/^([01]\d|2[0-3]):[0-5]\d$/.test(input.posting_time||'')?input.posting_time:current.posting_time;
  const platform=['facebook','both'].includes(input.platform)?input.platform:current.platform;
  await query('UPDATE marketing_settings SET enabled=?,posting_time=?,platform=? WHERE id=1',[enabled?1:0,posting_time,platform]);
  await logMarketing(`Auto marketing ${enabled?'enabled':'disabled'}; daily ${posting_time} Asia/Karachi; platform ${platform}.`);
  return getSettings();
}
function fallback(topic){
  return {main_caption:`${topic}\n\nStacklivo Solution, Multan helps businesses grow with websites, mobile apps, AI chatbots and UI/UX design. Message us to discuss your project.`,hashtags:'#StacklivoSolution #Multan #WebDevelopment #MobileAppDevelopment #AIChatbot #PakistanBusiness',group_variations:Array.from({length:5},(_,i)=>`${topic} — Stacklivo Solution, Multan. If your business needs a website, app or chatbot, message us and we will guide you. (${i+1})`)};
}
export async function ensureAutoQueue(days=7){
  const settings=await getSettings();
  if(!settings.enabled) return {enabled:false,created:0,skipped:0,settings};
  const now=pktParts(); const [h,m]=settings.posting_time.split(':').map(Number);
  const startOffset=now.minutes >= h*60+m ? 1 : 0;
  let created=0, skipped=0; const items=[];
  for(let i=0;i<days;i++){
    const date=addDays(now.date,startOffset+i);
    const topic=WEEKLY_TOPICS[(weekday(date)+6)%7];
    const autoKey=`auto-${date}`;
    let claim;
    try{ claim=await query('INSERT INTO auto_posts (auto_key,topic,scheduled_for) VALUES (?,?,?)',[autoKey,topic.topic,date]); }
    catch(e){ if(e.code==='ER_DUP_ENTRY'){skipped++; continue;} throw e; }
    let captions;
    try{ captions=await generateCaptions(topic.topic,settings.platform); }
    catch(e){ captions=fallback(topic.topic); await logMarketing(`Gemini failed for ${date}; fallback caption used: ${e.message}`,'warning'); }
    const when=scheduledUtc(date,settings.posting_time);
    const result=await query('INSERT INTO posts (topic,image_url,platform,main_caption,hashtags,group_variations,scheduled_at,status) VALUES (?,?,?,?,?,?,?,?)',
      [topic.topic,null,settings.platform,captions.main_caption,captions.hashtags,JSON.stringify(captions.group_variations),when,'scheduled']);
    await query('UPDATE auto_posts SET post_id=? WHERE id=?',[result.insertId,claim.insertId]);
    created++; items.push({date,day:topic.day,post_id:result.insertId,scheduled_at:when.toISOString()});
    await logMarketing(`Scheduled auto post for ${date} ${settings.posting_time} PKT: ${topic.day} topic.`);
  }
  return {enabled:true,created,skipped,items,settings};
}
export async function marketingStatus(){
  const settings=await getSettings();
  const upcoming=await query(`SELECT p.id,p.topic,p.platform,p.scheduled_at,p.status,p.error_log,a.scheduled_for
    FROM auto_posts a JOIN posts p ON p.id=a.post_id
    WHERE p.scheduled_at >= DATE_SUB(NOW(),INTERVAL 1 DAY)
    ORDER BY p.scheduled_at ASC LIMIT 14`);
  const logs=await query('SELECT id,level,message,created_at FROM marketing_logs ORDER BY id DESC LIMIT 30');
  return {settings,calendar:WEEKLY_TOPICS,upcoming,logs,instagram_configured:Boolean((process.env.META_IG_USER_ID||'').trim() && (process.env.META_IG_USER_ID||'').trim()!=='0')};
}
