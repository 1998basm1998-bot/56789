// المتغيرات وقاعدة البيانات في المتصفح
let db = JSON.parse(localStorage.getItem('schoolDB')) || {
    schoolName: '', schoolDate: '', theme: 'light',
    classes: [], regions: [], students: []
};
let currentStudentId = null;
let tempSiblings = [];

// المواد الدراسية لتوليد جدول الدرجات (حسب الصورة)
const subjects = ['العربي','الرياضيات','الإنكليزي','الإسلامية','الكيمياء','الفيزياء','الاحياء','الفنية','الرياضة','الجرائم'];

window.onload = () => {
    applyTheme(db.theme);
    if (!db.schoolName) {
        document.getElementById('setup-modal').classList.add('active');
    } else {
        document.getElementById('setup-modal').classList.remove('active');
        document.getElementById('app').classList.remove('hidden');
        initApp();
    }
};

function saveDB() { localStorage.setItem('schoolDB', JSON.stringify(db)); }

function saveSetup() {
    let name = document.getElementById('setup-school-name').value;
    let date = document.getElementById('setup-school-date').value;
    if (!name) return alert('يرجى كتابة اسم المدرسة');
    db.schoolName = name; db.schoolDate = date; saveDB(); location.reload();
}

function initApp() {
    document.getElementById('display-school-name').innerText = db.schoolName;
    document.getElementById('edit-school-name').value = db.schoolName;
    document.getElementById('edit-school-date').value = db.schoolDate;
    renderClasses(); renderRegions(); renderStudents(); populateClassSelects();
}

function updateSchool() {
    db.schoolName = document.getElementById('edit-school-name').value;
    db.schoolDate = document.getElementById('edit-school-date').value;
    saveDB(); initApp(); alert('تم الحفظ بنجاح');
}

// التبويبات والمظهر
function switchTab(tabId) {
    document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active-tab'));
    document.querySelectorAll('.nav-btn').forEach(el => el.classList.remove('active'));
    document.getElementById(`tab-${tabId}`).classList.add('active-tab');
    document.getElementById(`nav-${tabId}`).classList.add('active');
}

function toggleTheme() {
    db.theme = db.theme === 'light' ? 'dark' : 'light';
    applyTheme(db.theme); saveDB();
}
function applyTheme(theme) {
    if(theme === 'dark') document.body.classList.add('dark-mode');
    else document.body.classList.remove('dark-mode');
}

// النوافذ (Modals)
function showModal(id) { document.getElementById(id).classList.add('active'); }
function hideModal(id) { document.getElementById(id).classList.remove('active'); }

// ============ إدارة الصفوف والشعب ============
function addClass() {
    let name = document.getElementById('new-class-name').value;
    if(!name) return;
    db.classes.push({ id: Date.now(), name, sections: [] });
    saveDB(); document.getElementById('new-class-name').value = ''; initApp();
}
function deleteClass(id) { if(confirm('متأكد من الحذف؟')) { db.classes = db.classes.filter(c => c.id !== id); saveDB(); initApp(); } }

function addSection(classId) {
    let name = prompt("اكتب اسم الشعبة (مثال: أ, ب, ج):");
    if(name) { db.classes.find(c => c.id === classId).sections.push({ id: Date.now(), name }); saveDB(); initApp(); }
}
function deleteSection(classId, secId) {
    let cls = db.classes.find(c => c.id === classId);
    cls.sections = cls.sections.filter(s => s.id !== secId); saveDB(); initApp();
}

function renderClasses() {
    document.getElementById('classes-list').innerHTML = db.classes.map(c => `
        <div class="list-item">
            <div class="flex-between w-100 mb-1">
                <strong>${c.name}</strong>
                <div>
                    <button class="btn-3d success btn-small" onclick="addSection(${c.id})">إضافة شعبة</button>
                    <button class="btn-3d danger btn-small" onclick="deleteClass(${c.id})">حذف</button>
                </div>
            </div>
            <div>
                ${c.sections.map(s => `<span class="glass p-1" style="display:inline-block; margin:2px; cursor:pointer;" ondblclick="deleteSection(${c.id},${s.id})" title="انقر مرتين للحذف">${s.name} ✖</span>`).join('')}
            </div>
        </div>
    `).join('');
}

// ============ إدارة المناطق ============
function addRegion() {
    let name = document.getElementById('reg-name').value, driver = document.getElementById('reg-driver').value;
    let phone = document.getElementById('reg-phone').value, code = document.getElementById('reg-code').value;
    if(!name || !code) return alert("الاسم والرمز مطلوبان");
    db.regions.push({ id: Date.now(), name, driver, phone, code }); saveDB(); renderRegions();
    ['reg-name','reg-driver','reg-phone','reg-code'].forEach(id => document.getElementById(id).value = '');
}
function deleteRegion(id) { db.regions = db.regions.filter(r => r.id !== id); saveDB(); renderRegions(); }
function renderRegions() {
    document.getElementById('regions-list').innerHTML = db.regions.map(r => `
        <div class="list-item flex-between">
            <div><b>${r.name}</b> (الرمز: ${r.code})<br><small>السائق: ${r.driver} | ${r.phone}</small></div>
            <button class="btn-3d danger btn-small" onclick="deleteRegion(${r.id})">حذف</button>
        </div>
    `).join('');
}

// ============ الطلاب والإخوة ============
function populateClassSelects() {
    let options = '<option value="">اختر الصف</option>' + db.classes.map(c => `<option value="${c.id}">${c.name}</option>`).join('');
    document.getElementById('std-class').innerHTML = options; document.getElementById('sib-class').innerHTML = options;
}
function updateSectionDropdown() { updateDropdown('std-class', 'std-section'); }
function updateSibSectionDropdown() { updateDropdown('sib-class', 'sib-section'); }
function updateDropdown(classId, sectionId) {
    let val = document.getElementById(classId).value;
    let sel = document.getElementById(sectionId); sel.innerHTML = '<option value="">اختر الشعبة</option>';
    let cls = db.classes.find(c => c.id == val);
    if(cls) sel.innerHTML += cls.sections.map(s => `<option value="${s.id}">${s.name}</option>`).join('');
}

function checkRegionCode() {
    let code = document.getElementById('std-reg-code').value;
    let reg = db.regions.find(r => r.code === code);
    document.getElementById('std-reg-name').value = reg ? reg.name : '';
    document.getElementById('std-driver-name').value = reg ? reg.driver : '';
    document.getElementById('std-driver-phone').value = reg ? reg.phone : '';
}

function openAddStudentModal() {
    tempSiblings = []; renderTempSiblings();
    ['std-class','std-section','std-reg','std-name','std-phone','std-fee','std-reg-code','std-reg-name','std-driver-name','std-driver-phone'].forEach(id => document.getElementById(id).value = '');
    showModal('add-student-modal');
}

function saveSiblingTemp() {
    let name = document.getElementById('sib-name').value;
    if(!name) return;
    tempSiblings.push({
        regId: document.getElementById('sib-reg').value, name,
        classId: document.getElementById('sib-class').value, sectionId: document.getElementById('sib-section').value
    });
    renderTempSiblings(); hideModal('add-sibling-modal');
    ['sib-reg','sib-name','sib-class','sib-section'].forEach(id => document.getElementById(id).value = '');
}
function renderTempSiblings() {
    document.getElementById('siblings-temp-list').innerHTML = tempSiblings.map((s,i) => `
        <div class="list-item flex-between"><span>${s.name}</span> <button class="btn-3d danger btn-small" onclick="tempSiblings.splice(${i},1); renderTempSiblings()">حذف</button></div>
    `).join('');
}

function saveStudent() {
    let name = document.getElementById('std-name').value;
    if(!name) return alert('الاسم مطلوب');
    db.students.push({
        id: Date.now(), classId: document.getElementById('std-class').value, sectionId: document.getElementById('std-section').value,
        regId: document.getElementById('std-reg').value, name, phone: document.getElementById('std-phone').value,
        tuition: parseFloat(document.getElementById('std-fee').value) || 0, regionCode: document.getElementById('std-reg-code').value,
        siblings: [...tempSiblings], payments: [], grades: {}
    });
    saveDB(); hideModal('add-student-modal'); renderStudents();
}

function searchStudent() { renderStudents(document.getElementById('search-student').value); }
function renderStudents(filter = "") {
    let html = '';
    db.students.filter(s => s.name.startsWith(filter)).forEach(s => {
        let cls = db.classes.find(c => c.id == s.classId);
        let paid = s.payments.reduce((sum, p) => sum + p.amount, 0);
        html += `
        <div class="list-item flex-between" style="cursor:pointer;" onclick="openProfile(${s.id})">
            <div><strong>${s.name}</strong><br><small>الصف: ${cls?cls.name:''} | المتبقي: ${s.tuition - paid}</small></div>
            <button class="btn-3d danger btn-small" onclick="event.stopPropagation(); deleteStudent(${s.id})">حذف</button>
        </div>`;
    });
    document.getElementById('students-list').innerHTML = html;
}
function deleteStudent(id) { if(confirm("تأكيد الحذف؟")) { db.students = db.students.filter(s => s.id !== id); saveDB(); renderStudents(); } }

// ============ ملف الطالب والمالية ============
function openProfile(id) {
    currentStudentId = id; let s = db.students.find(x => x.id === id);
    document.getElementById('prof-name').innerText = s.name;
    document.getElementById('prof-reg').innerText = s.regId;
    updateFinance(s); showModal('student-profile-modal');
}
function updateFinance(s) {
    let paid = s.payments.reduce((sum, p) => sum + p.amount, 0);
    document.getElementById('prof-total').innerText = s.tuition;
    document.getElementById('prof-paid').innerText = paid;
    document.getElementById('prof-rem').innerText = s.tuition - paid;
    
    document.getElementById('payments-history').innerHTML = s.payments.map((p,i) => `
        <div class="list-item flex-between"><span>مبلغ: ${p.amount} | تاريخ: ${p.date}</span> <button class="btn-3d danger btn-small" onclick="delPayment(${i})">حذف</button></div>
    `).join('');
}
function submitPayment() {
    let amt = parseFloat(document.getElementById('pay-amount').value);
    if(amt > 0) {
        let s = db.students.find(x => x.id === currentStudentId);
        s.payments.push({ amount: amt, date: new Date().toLocaleDateString('en-GB') });
        saveDB(); document.getElementById('pay-amount').value = ''; updateFinance(s);
    }
}
function delPayment(i) { let s = db.students.find(x => x.id === currentStudentId); s.payments.splice(i, 1); saveDB(); updateFinance(s); }

// ============ سجل الدرجات ============
function openGrades() {
    let s = db.students.find(x => x.id === currentStudentId);
    let html = `
    <table class="grades-tbl">
        <thead>
            <tr>
                <th rowspan="2" class="bg-blue">المادة</th>
                <th colspan="3">الفصل الأول</th><th rowspan="2" class="bg-yellow">معدل ف1</th><th rowspan="2">نصف السنة</th>
                <th colspan="3">الفصل الثاني</th><th rowspan="2" class="bg-yellow">معدل ف2</th>
                <th rowspan="2" class="bg-yellow">السعي السنوي</th><th rowspan="2">الامتحان النهائي</th><th rowspan="2" class="bg-yellow">الدرجة النهائية</th>
            </tr>
            <tr><th>ش1</th><th>ش2</th><th>ش3</th><th>ش1</th><th>ش2</th><th>ش3</th></tr>
        </thead><tbody>`;
    
    subjects.forEach((sub, i) => {
        let g = s.grades[sub] || {};
        html += `<tr>
            <td style="font-weight:bold;">${sub}</td>
            <td><input type="text" id="g_${i}_m11" value="${g.m11||''}"></td>
            <td><input type="text" id="g_${i}_m12" value="${g.m12||''}"></td>
            <td><input type="text" id="g_${i}_m13" value="${g.m13||''}"></td>
            <td class="bg-yellow"><input type="text" id="g_${i}_avg1" value="${g.avg1||''}"></td>
            <td><input type="text" id="g_${i}_mid" value="${g.mid||''}"></td>
            <td><input type="text" id="g_${i}_m21" value="${g.m21||''}"></td>
            <td><input type="text" id="g_${i}_m22" value="${g.m22||''}"></td>
            <td><input type="text" id="g_${i}_m23" value="${g.m23||''}"></td>
            <td class="bg-yellow"><input type="text" id="g_${i}_avg2" value="${g.avg2||''}"></td>
            <td class="bg-yellow"><input type="text" id="g_${i}_year" value="${g.year||''}"></td>
            <td><input type="text" id="g_${i}_final" value="${g.final||''}"></td>
            <td class="bg-yellow"><input type="text" id="g_${i}_tot" value="${g.tot||''}"></td>
        </tr>`;
    });
    
    html += `<tr><td style="font-weight:bold;">المجموع/المعدل</td><td colspan="12"><input type="text" id="g_footer" value="${s.grades['footer']||''}" style="width:100%; text-align:right;" placeholder="اكتب المجموع والمعدل والنتيجة هنا..."></td></tr>`;
    html += `</tbody></table>`;
    document.getElementById('grades-table-container').innerHTML = html;
    showModal('grades-modal');
}
function saveGrades() {
    let s = db.students.find(x => x.id === currentStudentId);
    subjects.forEach((sub, i) => {
        s.grades[sub] = {
            m11: document.getElementById(`g_${i}_m11`).value, m12: document.getElementById(`g_${i}_m12`).value,
            m13: document.getElementById(`g_${i}_m13`).value, avg1: document.getElementById(`g_${i}_avg1`).value,
            mid: document.getElementById(`g_${i}_mid`).value, m21: document.getElementById(`g_${i}_m21`).value,
            m22: document.getElementById(`g_${i}_m22`).value, m23: document.getElementById(`g_${i}_m23`).value,
            avg2: document.getElementById(`g_${i}_avg2`).value, year: document.getElementById(`g_${i}_year`).value,
            final: document.getElementById(`g_${i}_final`).value, tot: document.getElementById(`g_${i}_tot`).value
        };
    });
    s.grades['footer'] = document.getElementById('g_footer').value;
    saveDB(); alert('تم حفظ الدرجات');
}

// ============ الطباعة والتصدير ============
function printGrades() {
    let s = db.students.find(x => x.id === currentStudentId); let cls = db.classes.find(c => c.id == s.classId);
    let table = document.getElementById('grades-table-container').innerHTML;
    // تحديث قيم ال input داخل ال html للطباعة
    document.querySelectorAll('#grades-table-container input').forEach(el => el.setAttribute('value', el.value));
    table = document.getElementById('grades-table-container').innerHTML;
    
    document.getElementById('print-area').innerHTML = `
        <div style="font-family: Arial; padding: 20px;">
            <div style="display:flex; justify-content:space-between; background:#1a4d94; color:#fff; padding:10px; font-weight:bold; font-size:20px; border: 2px solid #000;">
                <span>${db.schoolName}</span> <span>الصف: ${cls?cls.name:''}</span>
            </div>
            <div style="text-align:center; background:#ffff00; padding:10px; font-size:22px; font-weight:bold; border: 2px solid #000; border-top:none;">
                اسم الطالب: <span style="color:red;">${s.name}</span>
            </div>
            ${table}
        </div>
    `;
    window.print();
}

function printReceipt() {
    let s = db.students.find(x => x.id === currentStudentId); let cls = db.classes.find(c => c.id == s.classId);
    let paid = s.payments.reduce((sum, p) => sum + p.amount, 0);
    
    let html = `
    <div style="font-family: Arial; padding: 20px; background: #e1f5fe; border: 2px solid #000; width: 90%; margin: auto;">
        <div style="display:flex; justify-content:space-between; border-bottom: 2px solid #000; padding-bottom: 10px; margin-bottom: 10px; font-weight: bold;">
            <div>التاريخ: <br>${new Date().toLocaleDateString('en-GB')}</div>
            <h2 style="margin:0;">${db.schoolName}</h2>
            <div>القيد: <br>${s.regId}</div>
        </div>
        <table style="width:100%; border-collapse:collapse; text-align:center; font-weight:bold; border: 1px solid #000; margin-bottom:10px;" border="1">
            <tr>
                <td style="padding:8px;">الطالب</td><td colspan="3">${s.name}</td>
                <td>الصف</td><td>${cls?cls.name:''}</td><td>عدد الاخوة</td><td>${s.siblings.length}</td>
            </tr>
            <tr style="background: rgba(0,0,0,0.1); -webkit-print-color-adjust: exact;">
                <td style="padding:8px;">المبلغ الكلي</td><td>القسط الواحد</td><td>عدد المدفوع</td><td>مجموع المدفوع</td><td colspan="2">المتبقي</td>
            </tr>
            <tr>
                <td style="padding:8px;">${s.tuition}</td><td>-</td><td>${s.payments.length}</td><td>${paid}</td><td colspan="2">${s.tuition - paid}</td>
            </tr>
        </table>
        <table style="width:100%; border-collapse:collapse; text-align:center; font-weight:bold; border: 1px solid #000;" border="1">
            <tr style="background: rgba(0,0,0,0.1); -webkit-print-color-adjust: exact;"><td colspan="2">القسط الأول</td><td colspan="2">القسط الثاني</td><td colspan="2">القسط الثالث</td><td colspan="2">القسط الرابع</td></tr>
            <tr><td>المبلغ</td><td>التاريخ</td><td>المبلغ</td><td>التاريخ</td><td>المبلغ</td><td>التاريخ</td><td>المبلغ</td><td>التاريخ</td></tr>
            <tr>
                <td>${s.payments[0]?.amount||0}</td><td>${s.payments[0]?.date||'-'}</td>
                <td>${s.payments[1]?.amount||0}</td><td>${s.payments[1]?.date||'-'}</td>
                <td>${s.payments[2]?.amount||0}</td><td>${s.payments[2]?.date||'-'}</td>
                <td>${s.payments[3]?.amount||0}</td><td>${s.payments[3]?.date||'-'}</td>
            </tr>
            <tr style="background: rgba(0,0,0,0.1); -webkit-print-color-adjust: exact;"><td colspan="2">القسط الخامس</td><td colspan="2">القسط السادس</td><td colspan="2">القسط السابع</td><td colspan="2">القسط الثامن</td></tr>
            <tr>
                <td>${s.payments[4]?.amount||0}</td><td>${s.payments[4]?.date||'-'}</td>
                <td>${s.payments[5]?.amount||0}</td><td>${s.payments[5]?.date||'-'}</td>
                <td>${s.payments[6]?.amount||0}</td><td>${s.payments[6]?.date||'-'}</td>
                <td>${s.payments[7]?.amount||0}</td><td>${s.payments[7]?.date||'-'}</td>
            </tr>
        </table>
        <div style="font-size:12px; text-align:center; margin-top: 10px;">ولي الأمر ملزم بدفع المبلغ كامل في بداية العام أو أقساط دون قطع أي مبلغ في حالة نقله أو تركه المدرسة</div>
    </div>`;
    document.getElementById('print-area').innerHTML = html;
    window.print();
}

function exportStudentExcel() {
    let s = db.students.find(x => x.id === currentStudentId);
    let paid = s.payments.reduce((sum, p) => sum + p.amount, 0);
    let data = [
        ["الاسم", "القيد", "رقم الموبايل", "الكلي", "الواصل", "المتبقي"],
        [s.name, s.regId, s.phone, s.tuition, paid, s.tuition - paid],
        [], ["جدول الدفعات", "التاريخ", "المبلغ"]
    ];
    s.payments.forEach((p, i) => data.push([`الدفعة ${i+1}`, p.date, p.amount]));
    
    let ws = XLSX.utils.aoa_to_sheet(data);
    let wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "حساب الطالب");
    XLSX.writeFile(wb, `الطالب_${s.name}.xlsx`);
}
