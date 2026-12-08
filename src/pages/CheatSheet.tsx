import { objectiveIds, objectives } from '../lib/objectives';

const toc = [
  ['objectives', '7 objectives'],
  ['sources', 'แหล่งข้อมูล'],
  ['databases', 'Databases'],
  ['pubmed', 'PubMed'],
  ['ai', 'AI tools'],
  ['ai-vs', 'Traditional vs AI'],
  ['ai-lim', 'ข้อจำกัด AI'],
  ['design', 'Study design'],
  ['critique', 'Critique'],
  ['template', 'โครงคำตอบ'],
];

export function CheatSheet() {
  return (
    <main className="page cheat" id="main">
      <p className="eyebrow">ทบทวนก่อนสอบ</p>
      <h1>Cheat sheet</h1>
      <p className="lede">สรุปกรอบความรู้ที่ใช้ตอบ MEQ แบบย่อ เรียบเรียงใหม่เพื่อการทบทวน ไม่ใช่เอกสารของคณะ</p>
      <nav className="toc" aria-label="สารบัญ">
        {toc.map(([id, l]) => (
          <a key={id} href={`#/cheatsheet`} onClick={(e) => { e.preventDefault(); document.getElementById(id)?.scrollIntoView({ behavior: 'smooth' }); }}>
            {l}
          </a>
        ))}
      </nav>

      <section id="objectives" className="cs">
        <h2>7 objectives ที่ถูกประเมิน</h2>
        <ol className="obj-list">
          {objectiveIds.map((o) => (
            <li key={o}>
              <strong>{objectives[o].short}</strong>
              <span>{objectives[o].full}</span>
            </li>
          ))}
        </ol>
      </section>

      <section id="sources" className="cs">
        <h2>ประเภทแหล่งข้อมูล × 4 key factors</h2>
        <p>
          เลือกแหล่งโดยชั่ง <strong>Credibility</strong> (trustworthiness), <strong>Recency</strong>, <strong>General vs Specificity</strong> และ{' '}
          <strong>Comprehensibility</strong>
        </p>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">แหล่ง</th>
                <th scope="col">จุดเด่น</th>
                <th scope="col">ข้อจำกัด</th>
              </tr>
            </thead>
            <tbody>
              <tr>
                <th scope="row">Standard textbook</th>
                <td>พื้นฐานครบ เข้าใจง่าย เหมาะกับ background question</td>
                <td>Recency ต่ำสุด, general ไม่ตอบคำถามเฉพาะ</td>
              </tr>
              <tr>
                <th scope="row">Narrative review</th>
                <td>สรุปภาพรวมหัวข้อ อ่านง่าย</td>
                <td>ไม่เป็นระบบ เลือกอ้างอิงตามผู้เขียน เสี่ยง bias</td>
              </tr>
              <tr>
                <th scope="row">Guideline / recommendation</th>
                <td>Ready to use มากที่สุด credibility สูง มี strength of recommendation</td>
                <td>Update ช้า, general อาจไม่ตรงบริบท, อาจมี COI</td>
              </tr>
              <tr>
                <th scope="row">Systematic review / MA</th>
                <td>รวมหลักฐานอย่างเป็นระบบ อยู่บนสุดของ hierarchy</td>
                <td>คุณภาพขึ้นกับงานที่รวม, อาจไม่ทันงานใหม่, ต้องมีงานมากพอ</td>
              </tr>
              <tr>
                <th scope="row">Original article</th>
                <td>Recency สูงสุด, specific</td>
                <td>ต้อง critical appraise เอง, งานเดียวอาจไม่ generalize</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section id="databases" className="cs">
        <h2>Databases</h2>
        <dl className="defs">
          <dt>PubMed / MEDLINE</dt>
          <dd>ฟรี, ใช้ MeSH, ครอบคลุม biomedicine</dd>
          <dt>Embase</dt>
          <dd>เสียเงิน, เด่นด้าน pharmacology และวารสารยุโรป, ใช้ Emtree</dd>
          <dt>Scopus / Web of Science</dt>
          <dd>สหสาขา, มี citation analysis (ส่วนใหญ่ต้องสมัครสมาชิก)</dd>
          <dt>Google Scholar</dt>
          <dd>ฟรี กว้างมาก รวม grey literature แต่ filter น้อย เรียงตาม relevance/citation ไม่โปร่งใส ทำซ้ำยาก</dd>
          <dt>Semantic Scholar</dt>
          <dd>ฟรี มี AI ช่วย แต่ English only — เป็น corpus ของ AI search tools หลายตัว</dd>
        </dl>
      </section>

      <section id="pubmed" className="cs">
        <h2>PubMed search strategy</h2>
        <ol>
          <li>แตก PICO เป็น <strong>concepts</strong> (มักใช้ P + I, เพิ่ม C/O เมื่อผลเยอะเกิน)</li>
          <li>แต่ละ concept: <strong>MeSH</strong> + free text <code>[tiab]</code> + synonym, truncation <code>*</code>, phrase <code>" "</code></li>
          <li>
            <strong>OR</strong> ภายใน concept, <strong>AND</strong> ระหว่าง concepts, <strong>NOT</strong> ใช้อย่างระวัง (อาจตัดงานที่เกี่ยวข้องทิ้ง)
          </li>
          <li>Filters (article type, ปี, age, humans, ภาษา) และ <strong>Clinical Queries</strong></li>
        </ol>
        <pre className="code">
{`("Osteoarthritis, Knee"[MeSH] OR "knee osteoarthritis"[tiab])
AND
("Curcumin"[MeSH] OR curcumin*[tiab] OR turmeric[tiab])`}
        </pre>
        <div className="two">
          <div>
            <h3>Narrow (ผลเยอะไป)</h3>
            <ul>
              <li>เพิ่ม concept ด้วย AND</li>
              <li>ใช้ MeSH Major Topic [majr] / ค้นใน [ti]</li>
              <li>Filter study design, ปี, อายุ</li>
              <li>Clinical Queries แบบ narrow</li>
            </ul>
          </div>
          <div>
            <h3>Broaden (ผลน้อยไป)</h3>
            <ul>
              <li>เพิ่ม synonym ด้วย OR, truncation *</li>
              <li>ใช้ MeSH explode / คำที่กว้างขึ้น</li>
              <li>ตัด concept ที่ไม่จำเป็น (เช่น O)</li>
              <li>เอา filter ออก, ดู Similar articles</li>
            </ul>
          </div>
        </div>
      </section>

      <section id="ai" className="cs">
        <h2>AI tools</h2>
        <p>
          3 รูปแบบการใช้: <strong>information retrieval</strong> · <strong>literature searching</strong> · <strong>synthesize</strong>
        </p>
        <dl className="defs">
          <dt>SciSpace · Elicit · Consensus · AI2 Paper Finder</dt>
          <dd>
            หา/สรุปงานวิจัยด้วยภาษาธรรมชาติ ใช้ <strong>Semantic Scholar corpus</strong> → English only, full text เฉพาะ open access, อาจสร้างข้อมูลผิด
          </dd>
          <dt>Gemini Deep Research · Perplexity</dt>
          <dd>ค้นเว็บและเรียบเรียงเป็นรายงานพร้อมลิงก์ — เร็ว แต่แหล่งปนกันทั้งวิชาการและไม่วิชาการ ต้องตรวจ reference</dd>
          <dt>NotebookLM</dt>
          <dd>สรุป/ถามตอบจาก<strong>แหล่งที่เราเลือกเอง</strong>พร้อม reference ไปยังเอกสาร ลด hallucination แต่ขึ้นกับคุณภาพแหล่งที่ใส่</dd>
        </dl>
      </section>

      <section id="ai-vs" className="cs">
        <h2>Traditional vs AI searching</h2>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th scope="col"></th>
                <th scope="col">Traditional</th>
                <th scope="col">AI</th>
              </tr>
            </thead>
            <tbody>
              {[
                ['Speed', 'slow', 'fast'],
                ['Accuracy & reliability', 'high with expertise', 'variable'],
                ['Transparency', 'high', 'often low'],
                ['Skill requirement', 'high', 'low–moderate'],
                ['Novel discovery', 'limited', 'high potential'],
                ['Acceptance in academia', 'high', 'still emerging'],
              ].map(([k, a, b]) => (
                <tr key={k}>
                  <th scope="row">{k}</th>
                  <td>{a}</td>
                  <td>{b}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section id="ai-lim" className="cs">
        <h2>ข้อจำกัดของ AI 6 ข้อ + แนวปฏิบัติ</h2>
        <div className="two">
          <ol>
            <li><strong>Hallucination</strong> — แต่งข้อมูล/reference</li>
            <li><strong>AI dependency</strong> — พึ่งจนทักษะตัวเองลด</li>
            <li><strong>Automation bias</strong> — เชื่อ AI มากกว่าหลักฐาน</li>
            <li><strong>AI bias</strong> — bias จากข้อมูลที่ใช้ train</li>
            <li><strong>Data privacy</strong> — ข้อมูลผู้ป่วยรั่วไหล</li>
            <li><strong>Psychological impact</strong></li>
          </ol>
          <ul>
            <li>ชี้แจงทุกครั้งเมื่อใช้ AI</li>
            <li>รับผิดชอบต่อเนื้อหาที่ได้จาก AI เอง</li>
            <li>ห้ามนำข้อมูลผู้ป่วยเข้า AI ภายนอก (PDPA)</li>
            <li>ไม่ใช้ AI แทนการคิดของตัวเอง</li>
          </ul>
        </div>
      </section>

      <section id="design" className="cs">
        <h2>Study design</h2>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th scope="col">Design</th>
                <th scope="col">ลักษณะ</th>
                <th scope="col">ค่าที่ได้</th>
                <th scope="col">เหมาะกับ</th>
              </tr>
            </thead>
            <tbody>
              <tr><th scope="row">RCT</th><td>สุ่มให้ intervention แล้วติดตาม</td><td>RR, ARR, NNT, MD</td><td>Therapy</td></tr>
              <tr><th scope="row">Cohort</th><td>เริ่มจาก exposure ติดตามไปหา outcome</td><td>RR, incidence</td><td>Prognosis, harm</td></tr>
              <tr><th scope="row">Case-control</th><td>เริ่มจาก outcome ย้อนหา exposure</td><td>OR</td><td>Harm ที่เกิดน้อย</td></tr>
              <tr><th scope="row">Cross-sectional</th><td>วัด exposure + outcome ณ จุดเวลาเดียว</td><td>Prevalence, (prevalence) OR</td><td>Prevalence, diagnosis — บอก causation ไม่ได้</td></tr>
              <tr><th scope="row">SR-MA</th><td>รวมงานวิจัยอย่างเป็นระบบ</td><td>Pooled RR/OR</td><td>บนสุดของ hierarchy</td></tr>
            </tbody>
          </table>
        </div>
        <p>
          <strong>95% CI</strong>: ratio (RR/OR) คร่อม <strong>1</strong> หรือ difference (MD/ARR) คร่อม <strong>0</strong> → ไม่มีนัยสำคัญทางสถิติ · CI กว้าง → sample size เล็ก/ไม่แม่นยำ · “ไม่มีนัยสำคัญ” ≠ “เท่ากัน”
        </p>
        <p className="small muted">Hierarchy: SR-MA › RCT › cohort › case-control › cross-sectional › case series/report › expert opinion</p>
      </section>

      <section id="critique" className="cs">
        <h2>จุดที่ใช้ critique งานวิจัย</h2>
        <ul className="cols">
          <li>Open-label (โดยเฉพาะ outcome อัตวิสัย)</li>
          <li>Non-randomized → selection bias, confounding</li>
          <li>Single arm ไม่มีกลุ่มเปรียบเทียบ</li>
          <li>Sample size เล็ก, CI กว้าง</li>
          <li>ตัดผู้ป่วยออกอย่างลำเอียง / ไม่ใช่ ITT</li>
          <li>Surrogate outcome แทน clinical outcome</li>
          <li>Follow-up สั้น</li>
          <li>Overstatement ในบทสรุป</li>
          <li>Conflict of interest จาก funding</li>
          <li>Generalizability (single center, exclusion เข้ม)</li>
        </ul>
      </section>

      <section id="template" className="cs">
        <h2>โครงคำตอบที่ใช้ได้บ่อย</h2>
        <dl className="defs">
          <dt>ข้อดี 2 / ข้อจำกัด 2</dt>
          <dd>ตอบเป็นข้อ ๆ แต่ละข้อผูกกับศัพท์ในกรอบ (credibility, recency, specificity, comprehensibility / speed, transparency, hallucination ฯลฯ) + เหตุผลสั้น ๆ ในบริบทโจทย์</dd>
          <dt>อ่าน paper</dt>
          <dd>Design + เหตุผล → PICO ของงาน vs คำถามเรา → แปลผล (ค่า + CI) → ข้อจำกัด → นำไปใช้กับผู้ป่วยได้หรือไม่ เพราะอะไร</dd>
        </dl>
      </section>
    </main>
  );
}
