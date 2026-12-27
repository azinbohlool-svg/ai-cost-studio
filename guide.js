(() => {
const terms = [
['KPI','Key Performance Indicator','A number that tells you whether a goal is being met. For a support assistant, track cost per request and time to first reply.','شاخص کلیدی عملکرد؛ عددی که نشان می‌دهد چقدر به هدف نزدیک هستید. برای دستیار پشتیبانی، هزینهٔ هر درخواست و زمان شروع پاسخ دو نمونه‌اند.'],
['API','Application Programming Interface','A way for your app to call a model. Estimated API cost adds the monthly charges for all token categories, not server purchase costs.','رابط برنامه‌نویسی کاربردی؛ راه ارتباط برنامه با مدل. هزینهٔ تخمینی این بخش مجموع تعرفه‌های مصرف توکن است، نه هزینهٔ خرید سرور.'],
['Model calls','Business requests vs. model calls','One user request may call a model several times. Monthly calls = users × daily requests per user × active days × calls per request.','فراخوانی مدل؛ یک درخواست کاربر ممکن است چند بار مدل را اجرا کند. تعداد ماهانه برابر است با تعداد کاربران × درخواست روزانهٔ هر نفر × روزهای فعال × دفعات اجرای مدل در هر درخواست.'],
['Cost per business request','Average cost per user task','Divide monthly API cost by the number of business requests, not model calls. For cost per active user, divide by active users instead.','هزینهٔ هر درخواست کاری؛ هزینهٔ ماهانهٔ مدل را بر تعداد درخواست‌های کاربران تقسیم کنید، نه تعداد فراخوانی‌ها. برای هزینهٔ هر کاربر، مخرج تعداد کاربران فعال است.'],
['Token','Input, visible output and reasoning','A piece of text, not always a word. Input is what the model receives. Visible output is the answer. Count reasoning separately, even if billed at the output rate.','توکن بخشی از متن است، نه لزوماً یک کلمه. ورودی چیزی است که مدل دریافت می‌کند. خروجی قابل مشاهده همان پاسخ است. توکن‌های استدلال را جدا وارد کنید، حتی اگر نرخ آن‌ها با خروجی برابر باشد.'],
['Rate / 1M','Price per million tokens','At $2 per million, 500,000 tokens cost $1. Changing the currency label does not convert your rates.','قیمت هر یک میلیون توکن؛ با نرخ ۲ دلار، نیم میلیون توکن یک دلار هزینه دارد. تغییر واحد پول نرخ‌ها را تبدیل نمی‌کند.'],
['Cache read','Reused input and cache read share','Previously stored input used again. Reusing 500 of 2,000 input tokens gives a 25% read share.','خواندن از حافظهٔ موقت؛ بخشی از ورودی که دوباره استفاده می‌شود. بازیابی ۵۰۰ توکن از ۲٬۰۰۰ توکن ورودی یعنی سهم خواندن ۲۵ درصد است.'],
['Cache write','Input stored for later reuse','Read and write are separate parts of total input. With 2,000 input, 500 read and 200 written, 1,300 are ordinary input. Check whether the write fee replaces or adds to the input rate.','نوشتن در حافظهٔ موقت برای استفادهٔ بعدی. از ۲٬۰۰۰ توکن ورودی با ۵۰۰ خواندن و ۲۰۰ نوشتن، ۱٬۳۰۰ توکن عادی می‌ماند. تعرفهٔ نوشتن ممکن است جایگزین نرخ ورودی یا به آن اضافه شود.'],
['RPM','Requests Per Minute','Model calls in one minute. Peak RPM is the busiest minute you plan for. Sustainable RPM is what the tested system can maintain.','تعداد فراخوانی مدل در دقیقه؛ مقدار اوج برای شلوغ‌ترین دقیقه است. مقدار پایدار نشان می‌دهد سیستم در آزمون چه نرخی را می‌تواند حفظ کند.'],
['TPS / TPM','Tokens Per Second / Minute · Throughput','How much text the system must process across all calls. At 30 RPM × 2,000 input tokens, demand is 60,000 tokens per minute or 1,000 per second. Output includes reasoning.','نرخ پردازش توکن در ثانیه یا دقیقه. ۳۰ فراخوانی با ورودی ۲٬۰۰۰ توکن یعنی نیاز به پردازش ۶۰ هزار توکن در دقیقه یا هزار توکن در ثانیه. نرخ خروجی شامل استدلال هم هست.'],
['Concurrency','Peak active sequences','How many text sequences are being processed at once, not the number of registered users. More simultaneous sequences need more memory.','هم‌زمانی؛ تعداد جریان‌های متنی که در یک لحظه پردازش می‌شوند، نه کل کاربران. پردازش هم‌زمان بیشتر به حافظهٔ بیشتری نیاز دارد.'],
['P95','95th percentile','If P95 latency is 2 seconds, about 95 in 100 requests finish in 2 seconds or less. This is not the average.','صدک ۹۵؛ اگر زمان پاسخ در این صدک ۲ ثانیه باشد، حدود ۹۵ درخواست از هر ۱۰۰ درخواست در ۲ ثانیه یا کمتر تمام می‌شوند. این عدد میانگین نیست.'],
['TTFT','Time To First Token','Time from sending a request to the first piece of the reply. A target of 1,000 ms means one second to start, not finish.','زمان تا اولین توکن؛ فاصلهٔ ارسال درخواست تا شروع پاسخ. هدف ۱٬۰۰۰ میلی‌ثانیه یعنی یک ثانیه تا شروع پاسخ، نه پایان آن.'],
['E2E','End-to-End Latency','Time from sending the request until the entire answer arrives. It includes TTFT. Lower is faster.','تأخیر سرتاسری؛ از ارسال درخواست تا دریافت آخرین بخش پاسخ. زمان شروع پاسخ را هم در بر می‌گیرد. مقدار کمتر یعنی پاسخ سریع‌تر.'],
['SLA','Service Level Agreement','A service commitment, such as a response time limit. A target here is a goal, not proof that a provider meets it.','توافق‌نامهٔ سطح خدمت؛ تعهدی مانند سقف زمان پاسخ. وارد کردن یک هدف در برنامه به معنی تحقق یا تضمین آن نیست.'],
['Benchmark','Measured performance','A test under a known workload. Compare the same model, cards, precision and request sizes. Leave unknown measurements blank.','آزمون عملکرد؛ نتیجهٔ اندازه‌گیری زیر بار مشخص. مدل، کارت، دقت و اندازهٔ درخواست‌ها باید قابل مقایسه باشند. نتایج نامعلوم را خالی بگذارید.'],
['GPU','Graphics Processing Unit','A processor that runs many calculations in parallel. The shortlist checks memory fit, not guaranteed speed or answer quality.','پردازندهٔ گرافیکی؛ محاسبات زیادی را هم‌زمان انجام می‌دهد. فهرست پیشنهادی فقط ظرفیت حافظه را بررسی می‌کند و تضمین سرعت یا کیفیت نیست.'],
['RAM','Random Access Memory','Working memory for the server, operating system and applications. A 40 GB budget with a 25% reserve needs 50 GB.','حافظهٔ اصلی سرور برای سیستم‌عامل و برنامه‌ها. اگر برآورد اولیه ۴۰ گیگابایت باشد، با ۲۵ درصد ذخیره به ۵۰ گیگابایت می‌رسد.'],
['VRAM','Video Random Access Memory','Memory on the GPU, separate from server RAM. A 48 GB card at 90% usable capacity offers 43.2 GB for the estimate.','حافظهٔ روی کارت گرافیکی، جدا از حافظهٔ اصلی سرور. اگر ۹۰ درصد یک کارت ۴۸ گیگابایتی قابل استفاده باشد، ظرفیت مؤثر آن ۴۳٫۲ گیگابایت است.'],
['KV cache','Key–Value cache','GPU memory for previously processed text during generation. Longer conversations increase this estimate. This is not the cache read or write fee.','حافظهٔ کلید و مقدار؛ مدل هنگام پاسخ‌گویی اطلاعات متن قبلی را در آن نگه می‌دارد. متن طولانی‌تر حافظهٔ بیشتری می‌خواهد. این عدد با تعرفهٔ خواندن و نوشتن فرق دارد.'],
['Context / seq.','Resident context per sequence','Tokens kept in memory per active sequence. Native context is the model’s supported limit.','تعداد توکن‌های نگهداری‌شده در حافظه برای هر جریان فعال. سقف متن پشتیبانی‌شده به مدل بستگی دارد.'],
['BF16 / FP16','Brain floating point / floating point · 16 bits','Two formats for storing numbers. An 8B model has about 8 billion parameters. At 16 bits its weights alone need about 16 GB, before cache and runtime overhead.','دو قالب ۱۶ بیتی برای ذخیرهٔ اعداد. مدلی با ۸ میلیارد پارامتر در این دقت فقط برای وزن‌ها حدود ۱۶ گیگابایت فضا می‌خواهد؛ حافظهٔ موقت و سربار اجرا جداست.'],
['CPU / vCPU','Central Processing Unit / virtual CPU','The server’s general processor. A virtual CPU is a share of processing capacity, not necessarily a dedicated physical core.','پردازندهٔ مرکزی سرور و پردازندهٔ مجازی؛ هر واحد مجازی لزوماً یک هستهٔ فیزیکی اختصاصی نیست.'],
['GB / Gbps','Gigabytes / gigabits per second','GB measures storage or memory capacity. Gbps measures how fast data travels over a network.','گیگابایت واحد ظرفیت حافظه یا فضای ذخیره‌سازی است. گیگابیت بر ثانیه سرعت انتقال داده در شبکه را نشان می‌دهد.'],
['TCO','Total Cost of Ownership','All costs over a chosen period, including equipment, energy and staff. A monthly supplier quote alone is not TCO.','هزینهٔ کل مالکیت در یک دوره، شامل تجهیزات، انرژی و نیروی انسانی. مبلغ ماهانهٔ پیشنهاد فروشنده به‌تنهایی این هزینه را نشان نمی‌دهد.']
];
const modal=document.getElementById('guide'), search=modal.querySelector('input'), list=modal.querySelector('section'), lang=modal.querySelector('#language');
let fa=false;
function renderGuide(){
 const words=search.value.toLowerCase().trim().split(/\s+/);
 list.replaceChildren();
 for(const entry of terms){
  const hay=entry.join(' ').toLowerCase();
  if(!words.every(w=>hay.includes(w)))continue;
  const item=document.createElement('article');
  for(const [tag,value] of [['strong',entry[0]],['span',entry[1]],['p',entry[fa?3:2]]]){
   const node=document.createElement(tag);node.textContent=value;
   if(tag==='p'&&fa){node.dir='rtl';node.lang='fa'}
   item.append(node);
  }
  list.append(item);
 }
 if(!list.childElementCount)list.textContent=fa?'نتیجه‌ای پیدا نشد. یک کلمه یا مخفف را جست‌وجو کنید.':'No match. Try a shorter term or abbreviation.';
 list.scrollTop=0;
}
function openGuide(q){
 search.value=q;renderGuide();modal.showModal();search.focus();search.select();
}
document.getElementById('open-guide').onclick=()=>openGuide('');
search.oninput=e=>{e.stopPropagation();renderGuide()};
lang.onclick=()=>{
 fa=!fa;lang.textContent=fa?'English':'فارسی';
 modal.querySelector('h2').textContent=fa?'راهنمای شاخص‌ها':'KPI guide';
 search.placeholder=fa?'جست‌وجو: هزینه، حافظه، TTFT':'Search by term, e.g. latency or GPU';
 renderGuide();
};
const topics={'Demand assumptions':'RPM','Token usage & pricing':'Token','Peak demand & service targets':'P95','Memory-fit shortlist':'GPU','Performance evidence':'Benchmark','Infrastructure configuration & quote':'RAM','Current scenario':'API'};
document.querySelectorAll('.page h2,.page h3').forEach(h=>{
 const topic=topics[h.textContent.trim()];if(!topic)return;
 const b=document.createElement('button');b.type='button';b.className='topic-help';b.textContent='?';b.setAttribute('aria-label','Explain '+topic);b.setAttribute('aria-haspopup','dialog');b.onclick=()=>openGuide(topic);h.append(b);
});
})();
