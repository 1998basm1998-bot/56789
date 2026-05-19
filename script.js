// المتغيرات وقاعدة البيانات في المتصفح
let db = JSON.parse(localStorage.getItem('schoolDB')) || {
    schoolName: '', schoolDate: '', theme: 'light',
    classes: [], regions: [], students: []
};
let currentStudentId = null;
let editingStudentId = null;
let tempSiblings = [];

const defaultSubjects = ['العربي','الرياضيات','الإنكليزي','الإسلامية','الكيمياء','الفيزياء','الاحياء','الفنية','الرياضة','الجرائم'];

// ============ نظام التنبيهات المخصص 3D ============
function customAlert(msg) {
    document.getElementById('alert-msg').innerText = msg;
    document.getElementById('prompt-input').classList.add('hidden');
    document.getElementById('alert-cancel').classList.add('hidden');
    document.getElementById('alert-ok').onclick = () => { hideModal('custom-alert'); };
    showModal('custom-alert');
}

function customConfirm(msg, cb) {
    document.getElementById('alert-msg').innerText = msg;
    document.getElementById('prompt-input').classList.add('hidden');
    document.getElementById('alert-cancel').classList.remove('hidden');
    document.getElementById('alert-ok').onclick = () => { hideModal('custom-alert'); cb(true); };
    document.getElementById('alert-cancel').onclick = () => { hideModal('custom-alert'); cb(false); };
    showModal('custom-alert');
}

function customPrompt(msg, cb) {
    document.getElementById('alert-msg').innerText = msg;
    let inp = document.getElementById('prompt-input');
    inp.value = '';
    inp.classList.remove('hidden');
    document.getElementById('alert-cancel').classList.remove('hidden');
    document.getElementById('alert-ok').onclick = () => { hideModal('custom-alert'); cb(inp.value); };
    document.getElementById('alert-cancel').onclick = () => { hideModal('custom-alert'); cb(null); };
    showModal('custom-alert');
}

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
    if (!name) return customAlert('يرجى كتابة اسم المدرسة');
    db.schoolName = name; db.schoolDate = date; saveDB(); location.reload();
}

function initApp() {
    document.getElementById('display-school-name').innerText = db.schoolName;
    document.getElementById('edit-school-name').value = db.schoolName;
    document.getElementById('edit-school-date').value = db.schoolDate;
    renderClasses(); renderRegions(); renderStudents(); populateClassSelects();
    updateRepSectionDropdown();
}

function updateSchool() {
    db.schoolName = document.getElementById('edit-school-name').value;
    db.schoolDate = document.getElementById('edit-school-date').value;
    saveDB(); initApp(); customAlert('تم تحديث البيانات بنجاح');
}

function switchTab(tabId) {
    document.querySelectorAll('.tab-content').forEach(el => el.classList.remove('active-tab'));
    document.querySelectorAll('.nav-btn').forEach(el => el.classList.remove('active'));
    document.getElementById(`tab-${tabId}`).classList.add('active-tab');
    document.getElementById(`nav-${tabId}`).classList.add('active');
    if(tabId === 'reports') updateRepSectionDropdown();
}

function toggleTheme() {
    db.theme = db.theme === 'light' ? 'dark' : 'light';
    applyTheme(db.theme); saveDB();
}
function applyTheme(theme) {
    if(theme === 'dark') document.body.classList.add('dark-mode');
    else document.body.classList.remove('dark-mode');
}

function showModal(id) { document.getElementById(id).classList.add('active'); }
function hideModal(id) { document.getElementById(id).classList.remove('active'); }

// ============ إدارة الصفوف والشعب ============
function addClass() {
    let name = document.getElementById('new-class-name').value;
    if(!name) return;
    db.classes.push({ id: Date.now(), name, sections: [] });
    saveDB(); document.getElementById('new-class-name').value = ''; initApp();
}
function deleteClass(id) { 
    customConfirm('هل أنت متأكد من حذف هذا الصف بالكامل؟', (res) => { 
        if(res){ db.classes = db.classes.filter(c => c.id !== id); saveDB(); initApp(); } 
    }); 
}

function addSection(classId) {
    customPrompt("اكتب اسم الشعبة (مثال: أ, ب, ج):", (name) => {
        if(name) { db.classes.find(c => c.id === classId).sections.push({ id: Date.now(), name }); saveDB(); initApp(); }
    });
}
function deleteSection(classId, secId) {
    customConfirm('متأكد من حذف الشعبة؟', (res) => {
        if(res) {
            let cls = db.classes.find(c => c.id === classId);
            cls.sections = cls.sections.filter(s => s.id !== secId); saveDB(); initApp();
        }
    });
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
    if(!name || !code) return customAlert("الاسم والرمز مطلوبان");
    db.regions.push({ id: Date.now(), name, driver, phone, code }); saveDB(); renderRegions();
    ['reg-name','reg-driver','reg-phone','reg-code'].forEach(id => document.getElementById(id).value = '');
}
function deleteRegion(id) { 
    customConfirm('متأكد من الحذف؟', (res) => { 
        if(res){ db.regions = db.regions.filter(r => r.id !== id); saveDB(); renderRegions(); } 
    }); 
}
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
    document.getElementById('std-class').innerHTML = options; 
    document.getElementById('sib-class').innerHTML = options;
    document.getElementById('rep-class').innerHTML = options;
}
function updateSectionDropdown() { updateDropdown('std-class', 'std-section'); }
function updateSibSectionDropdown() { updateDropdown('sib-class', 'sib-section'); }
function updateRepSectionDropdown() { updateDropdown('rep-class', 'rep-section'); generateReport(); }

function updateDropdown(classId, sectionId, selectedVal = null) {
    let val = document.getElementById(classId).value;
    let sel = document.getElementById(sectionId); sel.innerHTML = '<option value="">اختر الشعبة</option>';
    let cls = db.classes.find(c => c.id == val);
    if(cls) {
        sel.innerHTML += cls.sections.map(s => `<option value="${s.id}">${s.name}</option>`).join('');
        if(selectedVal) sel.value = selectedVal;
    }
}

function checkRegionCode() {
    let code = document.getElementById('std-reg-code').value;
    let reg = db.regions.find(r => r.code === code);
    document.getElementById('std-reg-name').value = reg ? reg.name : '';
    document.getElementById('std-driver-name').value = reg ? reg.driver : '';
    document.getElementById('std-driver-phone').value = reg ? reg.phone : '';
}

function openAddStudentModal() {
    editingStudentId = null;
    tempSiblings = []; renderTempSiblings();
    ['std-class','std-section','std-reg','std-name','std-phone','std-fee','std-reg-code','std-reg-name','std-driver-name','std-driver-phone'].forEach(id => document.getElementById(id).value = '');
    showModal('add-student-modal');
}

function editStudent(id) {
    editingStudentId = id;
    let s = db.students.find(x => x.id === id);
    document.getElementById('std-class').value = s.classId;
    updateDropdown('std-class', 'std-section', s.sectionId);
    document.getElementById('std-reg').value = s.regId || '';
    document.getElementById('std-name').value = s.name;
    document.getElementById('std-phone').value = s.phone || '';
    document.getElementById('std-fee').value = s.tuition;
    document.getElementById('std-reg-code').value = s.regionCode || '';
    checkRegionCode();
    tempSiblings = s.siblings ? JSON.parse(JSON.stringify(s.siblings)) : [];
    renderTempSiblings();
    showModal('add-student-modal');
}

function saveSiblingTemp() {
    let name = document.getElementById('sib-name').value;
    if(!name) return customAlert('يرجى كتابة الاسم الثلاثي للأخ');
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
    if(!name) return customAlert('الاسم الثلاثي للطالب مطلوب');
    
    let studentData = {
        classId: document.getElementById('std-class').value, sectionId: document.getElementById('std-section').value,
        regId: document.getElementById('std-reg').value, name: name, phone: document.getElementById('std-phone').value,
        tuition: parseFloat(document.getElementById('std-fee').value) || 0, regionCode: document.getElementById('std-reg-code').value,
        siblings: [...tempSiblings]
    };

    if (editingStudentId) {
        let index = db.students.findIndex(x => x.id === editingStudentId);
        studentData.id = db.students[index].id;
        studentData.payments = db.students[index].payments;
        studentData.grades = db.students[index].grades;
        db.students[index] = studentData;
        customAlert('تم التعديل بنجاح');
    } else {
        studentData.id = Date.now();
        studentData.payments = [];
        studentData.grades = {};
        db.students.push(studentData);
        customAlert('تم إضافة الطالب بنجاح');
    }
    saveDB(); hideModal('add-student-modal'); renderStudents();
}

function searchStudent() { renderStudents(document.getElementById('search-student').value); }
function renderStudents(filter = "") {
    let html = '';
    db.students.forEach(s => {
        let matchMain = s.name.includes(filter);
        let matchSib = (s.siblings || []).find(sib => sib.name.includes(filter));
        
        if (matchMain || (filter !== "" && matchSib)) {
            let cls = db.classes.find(c => c.id == s.classId);
            let paid = s.payments.reduce((sum, p) => sum + p.amount, 0);
            
            html += `
            <div class="list-item flex-between" style="cursor:pointer;" onclick="openProfile(${s.id})">
                <div><strong>${s.name}</strong><br><small>الصف: ${cls?cls.name:''} | المتبقي: ${s.tuition - paid}</small></div>
                <div class="flex-row">
                    <button class="btn-3d warning btn-small m-0" onclick="event.stopPropagation(); editStudent(${s.id})">تعديل</button>
                    <button class="btn-3d danger btn-small m-0" onclick="event.stopPropagation(); deleteStudent(${s.id})">حذف</button>
                </div>
            </div>`;
        }
        
        if(filter === "" || matchMain || matchSib) {
            (s.siblings || []).forEach(sib => {
                if (filter === "" || sib.name.includes(filter) || matchMain) {
                    let sibCls = db.classes.find(c => c.id == sib.classId);
                    html += `
                    <div class="list-item flex-between" style="cursor:pointer; background: rgba(0,0,0,0.05); border-right: 4px solid #a777e3;" onclick="openProfile(${s.id})">
                        <div><strong>${sib.name}</strong> <small style="color:#a777e3;">(أخو ${s.name})</small><br><small>الصف: ${sibCls?sibCls.name:''}</small></div>
                        <button class="btn-3d btn-small m-0" style="background:#8e44ad;" onclick="event.stopPropagation(); openProfile(${s.id})">فتح الحساب</button>
                    </div>`;
                }
            });
        }
    });
    document.getElementById('students-list').innerHTML = html;
}

function deleteStudent(id) { 
    customConfirm("تأكيد الحذف نهائياً (شاملاً الإخوة والدفعات)؟", (res) => { 
        if(res){ db.students = db.students.filter(s => s.id !== id); saveDB(); renderStudents(); } 
    }); 
}

// ============ التقارير ============
function generateReport() {
    let classId = document.getElementById('rep-class').value;
    let sectionId = document.getElementById('rep-section').value;
    if(!classId || !sectionId) { document.getElementById('report-list').innerHTML = ''; return; }
    
    let filtered = db.students.filter(s => s.classId == classId && s.sectionId == sectionId).map(s => ({...s, isSib: false}));
    db.students.forEach(main => {
        (main.siblings || []).forEach(sib => {
            if(sib.classId == classId && sib.sectionId == sectionId) {
                filtered.push({ name: sib.name, isSib: true, mainName: main.name });
            }
        });
    });

    filtered.sort((a, b) => a.name.localeCompare(b.name, 'ar'));
    
    document.getElementById('report-list').innerHTML = filtered.map((s, i) => `
        <div class="list-item"><b>${i+1}.</b> ${s.name} ${s.isSib ? `<small style="color:#e74c3c;">(أخ/أخت لـ ${s.mainName})</small>` : ''}</div>
    `).join('');
}

function exportReportExcel() {
    let classId = document.getElementById('rep-class').value;
    let sectionId = document.getElementById('rep-section').value;
    let cls = db.classes.find(c => c.id == classId);
    let sec = cls ? cls.sections.find(x => x.id == sectionId) : null;
    
    if(!cls || !sec) return customAlert("الرجاء اختيار الصف والشعبة أولاً");
    
    let filtered = db.students.filter(s => s.classId == classId && s.sectionId == sectionId).map(s => ({...s, isSib: false, phoneNum: s.phone}));
    db.students.forEach(main => {
        (main.siblings || []).forEach(sib => {
            if(sib.classId == classId && sib.sectionId == sectionId) {
                filtered.push({ name: sib.name, isSib: true, phoneNum: main.phone });
            }
        });
    });
    filtered.sort((a, b) => a.name.localeCompare(b.name, 'ar'));
    
    let data = [
        [`تقرير الصف: ${cls.name} - الشعبة: ${sec.name}`],
        ["التسلسل", "اسم الطالب", "ملاحظة", "رقم الموبايل"]
    ];
    filtered.forEach((s, i) => {
        data.push([i+1, s.name, s.isSib ? 'أخ/أخت' : '', s.phoneNum]);
    });
    
    let ws = XLSX.utils.aoa_to_sheet(data);
    let wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "التقرير");
    XLSX.writeFile(wb, `تقرير_${cls.name}_${sec.name}.xlsx`);
}

// ============ ملف الطالب والمالية ============
function openProfile(id) {
    currentStudentId = id; let s = db.students.find(x => x.id === id);
    let cls = db.classes.find(c => c.id == s.classId);
    let sec = cls ? cls.sections.find(x => x.id == s.sectionId) : null;
    
    document.getElementById('prof-name').innerText = s.name;
    document.getElementById('prof-details').innerText = `الصف: ${cls?cls.name:'-'} | الشعبة: ${sec?sec.name:'-'} | موبايل: ${s.phone||'-'}`;
    document.getElementById('prof-reg').innerText = s.regId || '-';
    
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
        customAlert('تم التسديد بنجاح وتحديث المتبقي');
    }
}
function delPayment(i) { 
    customConfirm('حذف التسديد؟', (res) => {
        if(res){ let s = db.students.find(x => x.id === currentStudentId); s.payments.splice(i, 1); saveDB(); updateFinance(s); }
    });
}

// ============ سجل الدرجات المطور ============
function openGrades() {
    let s = db.students.find(x => x.id === currentStudentId);
    if(!s.grades) s.grades = {};
    if(!s.grades.subNames) s.grades.subNames = [...defaultSubjects];

    let html = `
    <table class="grades-tbl">
        <thead>
            <tr>
                <th rowspan="2" class="bg-blue" style="width:100px;">المادة</th>
                <th colspan="3">الفصل الأول</th><th rowspan="2" class="bg-yellow">معدل ف1</th><th rowspan="2">نصف السنة</th>
                <th colspan="3">الفصل الثاني</th><th rowspan="2" class="bg-yellow">معدل ف2</th>
                <th rowspan="2" class="bg-yellow">السعي السنوي</th><th rowspan="2">الامتحان النهائي</th><th rowspan="2" class="bg-yellow">الدرجة النهائية</th>
            </tr>
            <tr><th>ش1</th><th>ش2</th><th>ش3</th><th>ش1</th><th>ش2</th><th>ش3</th></tr>
        </thead><tbody>`;
    
    for(let i = 0; i < 10; i++) {
        let g = s.grades[i] || {};
        let subName = s.grades.subNames[i] || '';
        html += `<tr>
            <td><input type="text" id="g_sub_${i}" value="${subName}" class="sub-name" oninput="calcCols()"></td>
            <td><input type="number" id="g_${i}_m11" value="${g.m11||''}" oninput="calcRow(${i}); calcCols();"></td>
            <td><input type="number" id="g_${i}_m12" value="${g.m12||''}" oninput="calcRow(${i}); calcCols();"></td>
            <td><input type="number" id="g_${i}_m13" value="${g.m13||''}" oninput="calcRow(${i}); calcCols();"></td>
            <td class="bg-yellow"><input type="number" id="g_${i}_avg1" value="${g.avg1||''}" readonly></td>
            <td><input type="number" id="g_${i}_mid" value="${g.mid||''}" oninput="calcRow(${i}); calcCols();"></td>
            <td><input type="number" id="g_${i}_m21" value="${g.m21||''}" oninput="calcRow(${i}); calcCols();"></td>
            <td><input type="number" id="g_${i}_m22" value="${g.m22||''}" oninput="calcRow(${i}); calcCols();"></td>
            <td><input type="number" id="g_${i}_m23" value="${g.m23||''}" oninput="calcRow(${i}); calcCols();"></td>
            <td class="bg-yellow"><input type="number" id="g_${i}_avg2" value="${g.avg2||''}" readonly></td>
            <td class="bg-yellow"><input type="number" id="g_${i}_year" value="${g.year||''}" readonly></td>
            <td><input type="number" id="g_${i}_final" value="${g.final||''}" oninput="calcRow(${i}); calcCols();"></td>
            <td class="bg-yellow"><input type="number" id="g_${i}_tot" value="${g.tot||''}" readonly></td>
        </tr>`;
    }
    
    html += `<tr><td style="font-weight:bold;" class="bg-yellow">المجموع</td>
        <td class="bg-yellow"><input type="number" id="g_tot_m11" readonly></td><td class="bg-yellow"><input type="number" id="g_tot_m12" readonly></td><td class="bg-yellow"><input type="number" id="g_tot_m13" readonly></td>
        <td class="bg-yellow"><input type="number" id="g_tot_avg1" readonly></td><td class="bg-yellow"><input type="number" id="g_tot_mid" readonly></td>
        <td class="bg-yellow"><input type="number" id="g_tot_m21" readonly></td><td class="bg-yellow"><input type="number" id="g_tot_m22" readonly></td><td class="bg-yellow"><input type="number" id="g_tot_m23" readonly></td>
        <td class="bg-yellow"><input type="number" id="g_tot_avg2" readonly></td><td class="bg-yellow"><input type="number" id="g_tot_year" readonly></td>
        <td class="bg-yellow"><input type="number" id="g_tot_final" readonly></td><td class="bg-yellow"><input type="number" id="g_tot_tot" readonly></td>
    </tr>`;

    html += `<tr><td style="font-weight:bold;" class="bg-yellow">المعدل</td>
        <td class="bg-yellow"><input type="number" id="g_avg_m11" readonly></td><td class="bg-yellow"><input type="number" id="g_avg_m12" readonly></td><td class="bg-yellow"><input type="number" id="g_avg_m13" readonly></td>
        <td class="bg-yellow"><input type="number" id="g_avg_avg1" readonly></td><td class="bg-yellow"><input type="number" id="g_avg_mid" readonly></td>
        <td class="bg-yellow"><input type="number" id="g_avg_m21" readonly></td><td class="bg-yellow"><input type="number" id="g_avg_m22" readonly></td><td class="bg-yellow"><input type="number" id="g_avg_m23" readonly></td>
        <td class="bg-yellow"><input type="number" id="g_avg_avg2" readonly></td><td class="bg-yellow"><input type="number" id="g_avg_year" readonly></td>
        <td class="bg-yellow"><input type="number" id="g_avg_final" readonly></td><td class="bg-yellow"><input type="number" id="g_avg_tot" readonly></td>
    </tr>`;

    html += `<tr><td style="font-weight:bold;">النتيجة</td><td colspan="12"><input type="text" id="g_footer" value="${s.grades['footer']||''}" style="width:100%; text-align:right;" placeholder="اكتب النتيجة هنا..."></td></tr>`;
    html += `</tbody></table>`;
    
    document.getElementById('grades-table-container').innerHTML = html;
    
    for(let i=0; i<10; i++) calcRow(i);
    calcCols(); 
    showModal('grades-modal');
}

function calcRow(i) {
    let m11 = parseFloat(document.getElementById(`g_${i}_m11`).value);
    let m12 = parseFloat(document.getElementById(`g_${i}_m12`).value);
    let m13 = parseFloat(document.getElementById(`g_${i}_m13`).value);
    
    let sum1 = 0, count1 = 0;
    if(!isNaN(m11)){sum1+=m11;count1++;}
    if(!isNaN(m12)){sum1+=m12;count1++;}
    if(!isNaN(m13)){sum1+=m13;count1++;}
    let avg1 = count1 > 0 ? (sum1 / count1) : NaN;
    document.getElementById(`g_${i}_avg1`).value = !isNaN(avg1) ? Math.round(avg1) : '';

    let m21 = parseFloat(document.getElementById(`g_${i}_m21`).value);
    let m22 = parseFloat(document.getElementById(`g_${i}_m22`).value);
    let m23 = parseFloat(document.getElementById(`g_${i}_m23`).value);
    
    let sum2 = 0, count2 = 0;
    if(!isNaN(m21)){sum2+=m21;count2++;}
    if(!isNaN(m22)){sum2+=m22;count2++;}
    if(!isNaN(m23)){sum2+=m23;count2++;}
    let avg2 = count2 > 0 ? (sum2 / count2) : NaN;
    document.getElementById(`g_${i}_avg2`).value = !isNaN(avg2) ? Math.round(avg2) : '';

    let mid = parseFloat(document.getElementById(`g_${i}_mid`).value);

    let yearSum = 0, yearCount = 0;
    if(!isNaN(avg1)){yearSum+=avg1;yearCount++;}
    if(!isNaN(mid)){yearSum+=mid;yearCount++;}
    if(!isNaN(avg2)){yearSum+=avg2;yearCount++;}
    let year = (yearSum > 0) ? (yearSum / 3) : NaN; 
    document.getElementById(`g_${i}_year`).value = !isNaN(year) ? Math.round(year) : '';

    let final = parseFloat(document.getElementById(`g_${i}_final`).value);
    let tot = (!isNaN(year) && !isNaN(final)) ? ((year + final) / 2) : NaN;
    document.getElementById(`g_${i}_tot`).value = !isNaN(tot) ? Math.round(tot) : '';
}

function calcCols() {
    const cols = ['m11','m12','m13','avg1','mid','m21','m22','m23','avg2','year','final','tot'];
    
    let validSubjectsCount = 0;
    for(let i=0; i<10; i++) {
        let sub = document.getElementById(`g_sub_${i}`).value;
        if(sub && sub.trim() !== '') validSubjectsCount++;
    }
    if (validSubjectsCount === 0) validSubjectsCount = 1;

    cols.forEach(col => {
        let sum = 0, count = 0;
        for(let i=0; i<10; i++) {
            let val = parseFloat(document.getElementById(`g_${i}_${col}`).value);
            if(!isNaN(val)) { sum += val; count++; }
        }
        
        if(count > 0) {
            document.getElementById(`g_tot_${col}`).value = Math.round(sum);
            let avg = sum / validSubjectsCount;
            document.getElementById(`g_avg_${col}`).value = avg.toFixed(1).replace(/\.0$/, '');
        } else {
            document.getElementById(`g_tot_${col}`).value = '';
            document.getElementById(`g_avg_${col}`).value = '';
        }
    });
}

function saveGrades() {
    let s = db.students.find(x => x.id === currentStudentId);
    s.grades.subNames = [];
    for (let i = 0; i < 10; i++) {
        s.grades.subNames.push(document.getElementById(`g_sub_${i}`).value);
        s.grades[i] = {
            m11: document.getElementById(`g_${i}_m11`).value, m12: document.getElementById(`g_${i}_m12`).value,
            m13: document.getElementById(`g_${i}_m13`).value, avg1: document.getElementById(`g_${i}_avg1`).value,
            mid: document.getElementById(`g_${i}_mid`).value, m21: document.getElementById(`g_${i}_m21`).value,
            m22: document.getElementById(`g_${i}_m22`).value, m23: document.getElementById(`g_${i}_m23`).value,
            avg2: document.getElementById(`g_${i}_avg2`).value, year: document.getElementById(`g_${i}_year`).value,
            final: document.getElementById(`g_${i}_final`).value, tot: document.getElementById(`g_${i}_tot`).value
        };
    }
    s.grades['footer'] = document.getElementById('g_footer').value;
    saveDB(); customAlert('تم حفظ الدرجات وتحديث السجل');
}

// ============ الطباعة والتصدير ============
function printGrades() {
    let s = db.students.find(x => x.id === currentStudentId); let cls = db.classes.find(c => c.id == s.classId);
    document.querySelectorAll('#grades-table-container input').forEach(el => el.setAttribute('value', el.value));
    let table = document.getElementById('grades-table-container').innerHTML;
    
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
    let sec = cls ? cls.sections.find(x => x.id == s.sectionId) : null;
    let paid = s.payments.reduce((sum, p) => sum + p.amount, 0);
    
    let html = `
    <div style="font-family: Arial; padding: 20px; background: #e1f5fe; border: 2px solid #000; width: 90%; margin: auto;">
        <div style="display:flex; justify-content:space-between; border-bottom: 2px solid #000; padding-bottom: 10px; margin-bottom: 10px; font-weight: bold;">
            <div>التاريخ: <br>${new Date().toLocaleDateString('en-GB')}</div>
            <h2 style="margin:0;">${db.schoolName}</h2>
            <div>القيد: <br>${s.regId||'-'}</div>
        </div>
        <table style="width:100%; border-collapse:collapse; text-align:center; font-weight:bold; border: 1px solid #000; margin-bottom:10px;" border="1">
            <tr style="background: rgba(0,0,0,0.1); -webkit-print-color-adjust: exact;">
                <td style="padding:8px;">علاقة</td><td>الاسم</td><td>القيد</td><td>الصف</td><td>الشعبة</td><td>عدد الإخوة المضافين</td>
            </tr>
            <tr>
                <td style="padding:8px;">الطالب الرئيسي</td><td>${s.name}</td><td>${s.regId||'-'}</td><td>${cls?cls.name:''}</td><td>${sec?sec.name:''}</td><td rowspan="${(s.siblings ? s.siblings.length : 0) + 1}">${s.siblings ? s.siblings.length : 0}</td>
            </tr>
            ${s.siblings ? s.siblings.map(sib => {
                let sibC = db.classes.find(c => c.id == sib.classId);
                let sibS = sibC ? sibC.sections.find(x => x.id == sib.sectionId) : null;
                return `<tr><td style="padding:8px; color:#e74c3c;">أخ/أخت</td><td>${sib.name}</td><td>${sib.regId||'-'}</td><td>${sibC?sibC.name:''}</td><td>${sibS?sibS.name:''}</td></tr>`;
            }).join('') : ''}
        </table>
        
        <table style="width:100%; border-collapse:collapse; text-align:center; font-weight:bold; border: 1px solid #000; margin-bottom:10px;" border="1">
            <tr style="background: rgba(0,0,0,0.1); -webkit-print-color-adjust: exact;">
                <td style="padding:8px;">المبلغ الكلي</td><td>القسط الواحد</td><td>عدد المدفوع</td><td>مجموع المدفوع</td><td colspan="3">المتبقي</td>
            </tr>
            <tr>
                <td style="padding:8px;">${s.tuition}</td><td>-</td><td>${s.payments.length}</td><td>${paid}</td><td colspan="3">${s.tuition - paid}</td>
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
    let cls = db.classes.find(c => c.id == s.classId);
    let sec = cls ? cls.sections.find(x => x.id == s.sectionId) : null;
    let paid = s.payments.reduce((sum, p) => sum + p.amount, 0);
    
    let data = [
        ["معلومات الطالب"],
        ["العلاقة", "الاسم", "القيد", "رقم الموبايل", "الصف", "الشعبة", "الكلي", "الواصل", "المتبقي"],
        ["الرئيسي", s.name, s.regId||'', s.phone||'', cls?cls.name:'', sec?sec.name:'', s.tuition, paid, s.tuition - paid]
    ];
    
    if(s.siblings && s.siblings.length > 0) {
        s.siblings.forEach(sib => {
            let sibCls = db.classes.find(c => c.id == sib.classId);
            let sibSec = sibCls ? sibCls.sections.find(x => x.id == sib.sectionId) : null;
            data.push(["أخ/أخت", sib.name, sib.regId||'', "-", sibCls?sibCls.name:'', sibSec?sibSec.name:'', "-", "-", "-"]);
        });
    }

    data.push([]);
    data.push(["جدول الدفعات", "التاريخ", "المبلغ"]);
    s.payments.forEach((p, i) => data.push([`الدفعة ${i+1}`, p.date, p.amount]));
    
    let ws = XLSX.utils.aoa_to_sheet(data);
    let wb = XLSX.utils.book_new();
    XLSX.utils.book_append_sheet(wb, ws, "حساب الطالب");
    XLSX.writeFile(wb, `الطالب_${s.name}.xlsx`);
}
