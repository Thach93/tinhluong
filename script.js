// Global Variables
const halfDays = [];
const offDays = [];
const noPermissionDays = [];
const companyOffDays = [];
const sundayOffs = [];
const bonuses = [];
const extraAllowances = [];
const extraOvertimeDates = new Set();
let currentCalendarDate = new Date();

// Vietnamese Public Holidays Data
const VIETNAMESE_HOLIDAYS = {
    // 2024
    "2024-01-01": "Tết Dương lịch",
    "2024-02-08": "Nghỉ Tết Nguyên Đán",
    "2024-02-09": "Nghỉ Tết Nguyên Đán",
    "2024-02-10": "Mùng 1 Tết",
    "2024-02-11": "Mùng 2 Tết",
    "2024-02-12": "Mùng 3 Tết",
    "2024-02-13": "Nghỉ bù Tết",
    "2024-02-14": "Nghỉ bù Tết",
    "2024-04-18": "Giỗ Tổ Hùng Vương",
    "2024-04-30": "Ngày Giải phóng miền Nam",
    "2024-05-01": "Ngày Quốc tế Lao động",
    "2024-09-02": "Ngày Quốc khánh",
    "2024-09-03": "Nghỉ bù Quốc khánh",

    // 2025
    "2025-01-01": "Tết Dương lịch",
    "2025-01-27": "Nghỉ Tết Nguyên Đán",
    "2025-01-28": "Nghỉ Tết Nguyên Đán",
    "2025-01-29": "Mùng 1 Tết",
    "2025-01-30": "Mùng 2 Tết",
    "2025-01-31": "Mùng 3 Tết",
    "2025-02-01": "Nghỉ Tết",
    "2025-02-02": "Nghỉ Tết",
    "2025-04-06": "Giỗ Tổ Hùng Vương",
    "2025-04-30": "Ngày Giải phóng miền Nam",
    "2025-05-01": "Ngày Quốc tế Lao động",
    "2025-05-02": "Nghỉ bù",
    "2025-09-01": "Nghỉ bù Quốc khánh",
    "2025-09-02": "Ngày Quốc khánh",
};

// Utility Functions
function toYYYYMMDD(date) {
    const year = date.getFullYear();
    const month = String(date.getMonth() + 1).padStart(2, '0');
    const day = String(date.getDate()).padStart(2, '0');
    return `${year}-${month}-${day}`;
}

function formatCurrency(amount) {
    return new Intl.NumberFormat('vi-VN').format(amount);
}

function validatePhoneNumber(phone) {
    const phoneRegex = /^[0-9]{10,11}$/;
    return phoneRegex.test(phone);
}

function validateEmployeeCode(code) {
    return code.length >= 3 && code.length <= 10;
}

// Tab Management
function switchTab(tabName) {
    // Hide all tab contents
    const tabContents = document.querySelectorAll('.tab-content');
    tabContents.forEach(content => content.classList.remove('active'));
    
    // Remove active class from all tab buttons
    const tabButtons = document.querySelectorAll('.schedule-tabs .tab-button');
    tabButtons.forEach(button => button.classList.remove('active'));
    
    // Show selected tab content
    document.getElementById(tabName + 'Tab').classList.add('active');
    
    // Add active class to clicked button
    event.target.classList.add('active');
}

function switchBonusTab(tabName) {
    // Hide all bonus tab contents
    const tabContents = document.querySelectorAll('#bonusTab, #allowanceTab');
    tabContents.forEach(content => content.classList.remove('active'));
    
    // Remove active class from all bonus tab buttons
    const tabButtons = document.querySelectorAll('.bonus-tabs .tab-button');
    tabButtons.forEach(button => button.classList.remove('active'));
    
    // Show selected tab content
    document.getElementById(tabName + 'Tab').classList.add('active');
    
    // Add active class to clicked button
    event.target.classList.add('active');
}

// Employee Information Validation
function validateEmployeeInfo() {
    const employeeCode = document.getElementById('employeeCode').value.trim();
    const phoneNumber = document.getElementById('phoneNumber').value.trim();
    
    let isValid = true;
    let message = '';
    
    if (!employeeCode) {
        message += 'Vui lòng nhập mã công nhân.\n';
        isValid = false;
    } else if (!validateEmployeeCode(employeeCode)) {
        message += 'Mã công nhân phải có từ 3-10 ký tự.\n';
        isValid = false;
    }
    
    if (phoneNumber && !validatePhoneNumber(phoneNumber)) {
        message += 'Số điện thoại không hợp lệ (10-11 số).\n';
        isValid = false;
    }
    
    if (!isValid) {
        alert(message);
    }
    
    return isValid;
}

// Entry Management Functions
function addHalfDay() {
    const container = document.getElementById("halfDayContainer");
    const entryId = `halfDay-${Date.now()}`;
    const div = document.createElement("div");
    div.className = "entry-container";
    div.id = entryId;

    const dateInput = document.createElement("input");
    dateInput.type = "date";
    dateInput.onchange = () => {
        updateHalfDay(entryId, dateInput.value, select.value);
        updateOvertimeCalculationFields();
        renderCalendar();
    };

    const select = document.createElement("select");
    select.innerHTML = `
        <option value="morning">Buổi sáng (4.5h)</option>
        <option value="afternoon">Buổi chiều (3.5h)</option>
    `;
    select.onchange = () => {
        updateHalfDay(entryId, dateInput.value, select.value);
        updateOvertimeCalculationFields();
        renderCalendar();
    };

    const deleteBtn = document.createElement("button");
    deleteBtn.innerHTML = '<i class="fas fa-trash"></i> Xóa';
    deleteBtn.onclick = () => {
        deleteEntry(entryId, halfDays, container);
        updateOvertimeCalculationFields();
        renderCalendar();
    };

    div.appendChild(dateInput);
    div.appendChild(select);
    div.appendChild(deleteBtn);
    container.appendChild(div);

    halfDays.push({ id: entryId, date: '', type: 'morning' });
}

function addOffDay() {
    const container = document.getElementById("offDayContainer");
    const entryId = `offDay-${Date.now()}`;
    const div = document.createElement("div");
    div.className = "entry-container";
    div.id = entryId;

    const dateInput = document.createElement("input");
    dateInput.type = "date";
    dateInput.onchange = () => {
        updateOffDay(entryId, dateInput.value);
        updateOvertimeCalculationFields();
        renderCalendar();
    };

    const deleteBtn = document.createElement("button");
    deleteBtn.innerHTML = '<i class="fas fa-trash"></i> Xóa';
    deleteBtn.onclick = () => {
        deleteEntry(entryId, offDays, container);
        updateOvertimeCalculationFields();
        renderCalendar();
    };

    div.appendChild(dateInput);
    div.appendChild(deleteBtn);
    container.appendChild(div);

    offDays.push({ id: entryId, date: '' });
}

function addNoPermissionDay() {
    const container = document.getElementById("noPermissionContainer");
    const entryId = `noPermission-${Date.now()}`;
    const div = document.createElement("div");
    div.className = "entry-container";
    div.id = entryId;

    const dateInput = document.createElement("input");
    dateInput.type = "date";
    dateInput.onchange = () => {
        updateNoPermissionDay(entryId, dateInput.value);
        updateOvertimeCalculationFields();
        renderCalendar();
    };

    const deleteBtn = document.createElement("button");
    deleteBtn.innerHTML = '<i class="fas fa-trash"></i> Xóa';
    deleteBtn.onclick = () => {
        deleteEntry(entryId, noPermissionDays, container);
        updateOvertimeCalculationFields();
        renderCalendar();
    };

    div.appendChild(dateInput);
    div.appendChild(deleteBtn);
    container.appendChild(div);

    noPermissionDays.push({ id: entryId, date: '' });
}

function addCompanyOffDay() {
    const container = document.getElementById("companyOffContainer");
    const entryId = `companyOff-${Date.now()}`;
    const div = document.createElement("div");
    div.className = "entry-container";
    div.id = entryId;

    const dateInput = document.createElement("input");
    dateInput.type = "date";
    dateInput.onchange = () => {
        updateCompanyOffDay(entryId, dateInput.value);
        updateOvertimeCalculationFields();
        renderCalendar();
    };

    const deleteBtn = document.createElement("button");
    deleteBtn.innerHTML = '<i class="fas fa-trash"></i> Xóa';
    deleteBtn.onclick = () => {
        deleteEntry(entryId, companyOffDays, container);
        updateOvertimeCalculationFields();
        renderCalendar();
    };

    div.appendChild(dateInput);
    div.appendChild(deleteBtn);
    container.appendChild(div);

    companyOffDays.push({ id: entryId, date: '' });
}

function addSundayOff() {
    const startValue = document.getElementById("startDate").value;
    const endValue = document.getElementById("endDate").value;

    if (!startValue || !endValue) {
        showNotification('Vui lòng chọn ngày bắt đầu và kết thúc trước.', 'warning');
        return;
    }

    const start = new Date(startValue);
    const end = new Date(endValue);
    
    const sundaysInRange = [];
    let current = new Date(start);
    const existingSundayOffs = sundayOffs.map(s => s.date);

    while (current <= end) {
        const dateStr = toYYYYMMDD(current);
        if (current.getDay() === 0 && !existingSundayOffs.includes(dateStr)) {
            sundaysInRange.push(dateStr);
        }
        current.setDate(current.getDate() + 1);
    }

    if (sundaysInRange.length === 0) {
        showNotification('Không có ngày Chủ Nhật nào khả dụng trong khoảng thời gian đã chọn.', 'warning');
        return;
    }

    const container = document.getElementById("sundayOffContainer");
    const entryId = `sundayOff-${Date.now()}`;
    const div = document.createElement("div");
    div.className = "entry-container";
    div.id = entryId;

    const select = document.createElement("select");
    let optionsHTML = `<option value="">-- Chọn ngày Chủ Nhật --</option>`;
    sundaysInRange.forEach(dateStr => {
        const formattedDate = new Date(dateStr).toLocaleDateString('vi-VN');
        optionsHTML += `<option value="${dateStr}">${formattedDate}</option>`;
    });
    select.innerHTML = optionsHTML;
    
    select.onchange = () => {
        updateSundayOff(entryId, select.value);
        renderCalendar();
    };

    const deleteBtn = document.createElement("button");
    deleteBtn.innerHTML = '<i class="fas fa-trash"></i> Xóa';
    deleteBtn.onclick = () => {
        deleteEntry(entryId, sundayOffs, container);
        renderCalendar();
    };

    div.appendChild(select);
    div.appendChild(deleteBtn);
    container.appendChild(div);

    sundayOffs.push({ id: entryId, date: '' });
}

function addBonus() {
    const container = document.getElementById("bonusContainer");
    const entryId = `bonus-${Date.now()}`;
    const div = document.createElement("div");
    div.className = "entry-container";
    div.id = entryId;

    const amountInput = document.createElement("input");
    amountInput.type = "number";
    amountInput.placeholder = "Số tiền thưởng (VND)";
    amountInput.onchange = () => updateBonus(entryId, amountInput.value);

    const descriptionInput = document.createElement("input");
    descriptionInput.type = "text";
    descriptionInput.placeholder = "Mô tả (ví dụ: Thưởng Tết)";
    descriptionInput.onchange = () => updateBonus(entryId, amountInput.value, descriptionInput.value);

    const deleteBtn = document.createElement("button");
    deleteBtn.innerHTML = '<i class="fas fa-trash"></i> Xóa';
    deleteBtn.onclick = () => deleteEntry(entryId, bonuses, container);

    div.appendChild(amountInput);
    div.appendChild(descriptionInput);
    div.appendChild(deleteBtn);
    container.appendChild(div);

    bonuses.push({ id: entryId, amount: 0, description: '' });
}

function addExtraAllowance() {
    const container = document.getElementById("extraAllowanceContainer");
    const entryId = `allowance-${Date.now()}`;
    const div = document.createElement("div");
    div.className = "entry-container";
    div.id = entryId;

    const amountInput = document.createElement("input");
    amountInput.type = "number";
    amountInput.placeholder = "Số tiền phụ cấp (VND)";
    amountInput.onchange = () => updateExtraAllowance(entryId, amountInput.value);

    const descriptionInput = document.createElement("input");
    descriptionInput.type = "text";
    descriptionInput.placeholder = "Mô tả (ví dụ: Phụ cấp đi lại)";
    descriptionInput.onchange = () => updateExtraAllowance(entryId, amountInput.value, descriptionInput.value);

    const deleteBtn = document.createElement("button");
    deleteBtn.innerHTML = '<i class="fas fa-trash"></i> Xóa';
    deleteBtn.onclick = () => deleteEntry(entryId, extraAllowances, container);

    div.appendChild(amountInput);
    div.appendChild(descriptionInput);
    div.appendChild(deleteBtn);
    container.appendChild(div);

    extraAllowances.push({ id: entryId, amount: 0, description: '' });
}

// Update Functions
function updateHalfDay(id, date, type) {
    const entry = halfDays.find(h => h.id === id);
    if (entry) {
        entry.date = date;
        entry.type = type;
    }
}

function updateOffDay(id, date) {
    const entry = offDays.find(o => o.id === id);
    if (entry) entry.date = date;
}

function updateNoPermissionDay(id, date) {
    const entry = noPermissionDays.find(n => n.id === id);
    if (entry) entry.date = date;
}

function updateCompanyOffDay(id, date) {
    const entry = companyOffDays.find(c => c.id === id);
    if (entry) entry.date = date;
}

function updateSundayOff(id, date) {
    const entry = sundayOffs.find(s => s.id === id);
    if (entry) entry.date = date;
}

function updateBonus(id, amount, description) {
    const entry = bonuses.find(b => b.id === id);
    if (entry) {
        entry.amount = parseInt(amount) || 0;
        entry.description = description || '';
    }
}

function updateExtraAllowance(id, amount, description) {
    const entry = extraAllowances.find(a => a.id === id);
    if (entry) {
        entry.amount = parseInt(amount) || 0;
        entry.description = description || '';
    }
}

function deleteEntry(id, array, container) {
    const index = array.findIndex(item => item.id === id);
    if (index !== -1) {
        array.splice(index, 1);
        const element = document.getElementById(id);
        if (element) element.remove();
    }
}

// Calculation Functions
function demNgayCongVaChuNhat(start, end) {
    let ngayCong = 0;
    let chuNhat = 0;
    let ngayLe = 0;

    let current = new Date(start);
    const offDayDates = offDays.filter(o => o.date).map(o => o.date);
    const noPermissionDates = noPermissionDays.filter(n => n.date).map(n => n.date);
    const companyOffDates = companyOffDays.filter(c => c.date).map(c => c.date);
    const sundayOffDates = sundayOffs.filter(s => s.date).map(s => s.date);

    while (current <= end) {
        const dateStr = toYYYYMMDD(current);
        const dayOfWeek = current.getDay();

        if (VIETNAMESE_HOLIDAYS[dateStr]) {
            if (dayOfWeek !== 0) {
                ngayLe++;
                ngayCong++;
            }
        }

        if (dayOfWeek === 0) {
            if (!sundayOffDates.includes(dateStr) && !offDayDates.includes(dateStr) && !noPermissionDates.includes(dateStr) && !companyOffDates.includes(dateStr)) {
                chuNhat++;
            }
        } else {
            if (!VIETNAMESE_HOLIDAYS[dateStr] && !offDayDates.includes(dateStr) && !noPermissionDates.includes(dateStr) && !companyOffDates.includes(dateStr)) {
                ngayCong++;
            }
        }
        current.setDate(current.getDate() + 1);
    }
    return { ngayCong, chuNhat, ngayLe };
}

function updateOvertimeCalculationFields() {
    const startValue = document.getElementById("startDate").value;
    const endValue = document.getElementById("endDate").value;
    if (!startValue || !endValue) {
        document.getElementById("overtimeHoursAuto").value = 0;
        document.getElementById("totalOvertimeHours").value = 0;
        document.getElementById("extraOvertimeDatesContainer").innerHTML = "";
        return;
    }

    const start = new Date(startValue);
    const end = new Date(endValue);
    
    if (isNaN(start) || isNaN(end) || start > end) {
        document.getElementById("overtimeHoursAuto").value = 0;
        document.getElementById("totalOvertimeHours").value = 0;
        document.getElementById("extraOvertimeDatesContainer").innerHTML = "";
        renderCalendar();
        return;
    }
    
    const offDayDates = offDays.filter(o => o.date).map(o => o.date);
    const noPermissionDates = noPermissionDays.filter(n => n.date).map(n => n.date);
    const companyOffDates = companyOffDays.filter(c => c.date).map(c => c.date);
    const halfDayDetails = halfDays.filter(h => h.date);

    let autoOvertime = 0;
    let current = new Date(start);
    const extraOvertimeContainer = document.getElementById("extraOvertimeDatesContainer");
    extraOvertimeContainer.innerHTML = "";

    const dayNames = ["Chủ Nhật", "Thứ Hai", "Thứ Ba", "Thứ Tư", "Thứ Năm", "Thứ Sáu", "Thứ Bảy"];

    while (current <= end) {
        const dateStr = toYYYYMMDD(current);
        const dayOfWeek = current.getDay();
        const dayName = dayNames[dayOfWeek];
        
        // Kiểm tra xem có phải ngày làm việc không
        const isWorkDay = dayOfWeek !== 0 && 
                         !offDayDates.includes(dateStr) && 
                         !noPermissionDates.includes(dateStr) && 
                         !companyOffDates.includes(dateStr) && 
                         !VIETNAMESE_HOLIDAYS[dateStr];

        if (isWorkDay) {
            const halfDayEntry = halfDayDetails.find(h => h.date === dateStr);
            if (!halfDayEntry || halfDayEntry.type === "afternoon") {
                autoOvertime += 1;
            }
            
            const checkboxId = `extraOt-${dateStr}`;
            const label = document.createElement("label");
            label.innerHTML = `<input type="checkbox" id="${checkboxId}" value="${dateStr}" ${extraOvertimeDates.has(dateStr) ? 'checked' : ''}> Ngày ${dayName}, ${new Date(dateStr + 'T00:00:00').toLocaleDateString('vi-VN')} (Thêm 2 giờ)`;
            
            const checkbox = label.querySelector('input');
            checkbox.onchange = (event) => {
                if (event.target.checked) {
                    extraOvertimeDates.add(dateStr);
                } else {
                    extraOvertimeDates.delete(dateStr);
                }
                updateTotalOvertimeHours();
                renderCalendar();
            };
            extraOvertimeContainer.appendChild(label);
        }
        
        current.setDate(current.getDate() + 1);
    }

    document.getElementById("overtimeHoursAuto").value = autoOvertime;
    updateTotalOvertimeHours();
}

function updateTotalOvertimeHours() {
    const autoOt = parseInt(document.getElementById("overtimeHoursAuto").value) || 0;
    const extraOt = extraOvertimeDates.size * 2;
    const totalOt = autoOt + extraOt;
    document.getElementById("totalOvertimeHours").value = totalOt;
    
    // Tính phần cơm tối (mỗi ngày có tăng ca = 1 phần)
    const overtimeDays = Math.ceil(totalOt / 8); // Ước tính số ngày có tăng ca
    document.getElementById("overtimeMeals").value = overtimeDays;
}

// Toggle Functions
function toggleEditMode() {
    const editModeEnabled = document.getElementById("editModeToggle").checked;
    const editableComponents = document.getElementById("editableSalaryComponents");
    editableComponents.style.display = editModeEnabled ? "block" : "none";
    
    // Save edit mode state
    localStorage.setItem('editModeEnabled', editModeEnabled);
    
    if (editModeEnabled) {
        showNotification('Chế độ chỉnh sửa đã được bật. Bạn có thể điều chỉnh các thông số lương.', 'info');
    }
}

// Function to save salary configuration
function saveSalaryConfig() {
    const config = {
        regularRate: document.getElementById("editableRegularRate").value,
        otRate: document.getElementById("editableOtRate").value,
        sundayRate: document.getElementById("editableSundayRate").value,
        allowance: document.getElementById("editableAllowance").value,
        mealCost: document.getElementById("editableMealCost").value,
        baseWorkDays: document.getElementById("editableBaseWorkDays").value,
        baseAttendanceBonus: document.getElementById("editableBaseAttendanceBonus").value,
        penalty1Day: document.getElementById("editablePenalty1Day").value,
        penalty2Days: document.getElementById("editablePenalty2Days").value,
        penalty3Days: document.getElementById("editablePenalty3Days").value,
        penaltyRatio: document.getElementById("editablePenaltyRatio").value,
        sundayBonus1: document.getElementById("editableSundayBonus1").value,
        sundayBonus2: document.getElementById("editableSundayBonus2").value,
        sundayBonus3: document.getElementById("editableSundayBonus3").value,
        sundayBonus4: document.getElementById("editableSundayBonus4").value
    };
    
    localStorage.setItem('salaryConfig', JSON.stringify(config));
    showNotification('✅ Đã lưu cấu hình lương thành công!', 'success');
}

// Function to load salary configuration
function loadSalaryConfig() {
    const savedConfig = localStorage.getItem('salaryConfig');
    if (savedConfig) {
        const config = JSON.parse(savedConfig);
        
        document.getElementById("editableRegularRate").value = config.regularRate || 24000;
        document.getElementById("editableOtRate").value = config.otRate || 36000;
        document.getElementById("editableSundayRate").value = config.sundayRate || 48000;
        document.getElementById("editableAllowance").value = config.allowance || 200000;
        document.getElementById("editableMealCost").value = config.mealCost || 25000;
        document.getElementById("editableBaseWorkDays").value = config.baseWorkDays || 26;
        document.getElementById("editableBaseAttendanceBonus").value = config.baseAttendanceBonus || 1000000;
        document.getElementById("editablePenalty1Day").value = config.penalty1Day || 200000;
        document.getElementById("editablePenalty2Days").value = config.penalty2Days || 300000;
        document.getElementById("editablePenalty3Days").value = config.penalty3Days || 500000;
        document.getElementById("editablePenaltyRatio").value = config.penaltyRatio || 1;
        document.getElementById("editableSundayBonus1").value = config.sundayBonus1 || 100000;
        document.getElementById("editableSundayBonus2").value = config.sundayBonus2 || 300000;
        document.getElementById("editableSundayBonus3").value = config.sundayBonus3 || 500000;
        document.getElementById("editableSundayBonus4").value = config.sundayBonus4 || 700000;
    }
    
    // Load edit mode state
    const editModeEnabled = localStorage.getItem('editModeEnabled') === 'true';
    document.getElementById("editModeToggle").checked = editModeEnabled;
    const editableComponents = document.getElementById("editableSalaryComponents");
    editableComponents.style.display = editModeEnabled ? "block" : "none";
}

// Main Calculation Function
function tinhLuong() {


    const start = new Date(document.getElementById("startDate").value);
    const end = new Date(document.getElementById("endDate").value);
    if (isNaN(start) || isNaN(end) || start > end) {
        showNotification('Vui lòng nhập ngày bắt đầu và kết thúc hợp lệ.', 'error');
        return;
    }

    const otHours = parseInt(document.getElementById("totalOvertimeHours").value) || 0;
    const validOffDays = offDays.filter(o => o.date).length;
    const validNoPermissionDays = noPermissionDays.filter(n => n.date).length;
    const validCompanyOffDays = companyOffDays.filter(c => c.date).length;
    const validSundayOffs = sundayOffs.filter(s => s.date).length;

    const { ngayCong, chuNhat, ngayLe } = demNgayCongVaChuNhat(start, end);

    const editModeEnabled = document.getElementById("editModeToggle").checked;
    const regularRate = editModeEnabled ? parseInt(document.getElementById("editableRegularRate").value) || 0 : 24000;
    const otRate = editModeEnabled ? parseInt(document.getElementById("editableOtRate").value) || 0 : 36000;
    const sundayRate = editModeEnabled ? parseInt(document.getElementById("editableSundayRate").value) || 0 : 48000;
    const allowance = editModeEnabled ? parseInt(document.getElementById("editableAllowance").value) || 0 : 200000;
    const mealCost = editModeEnabled ? parseInt(document.getElementById("editableMealCost").value) || 0 : 25000;
    const baseWorkDays = editModeEnabled ? parseInt(document.getElementById("editableBaseWorkDays").value) || 0 : 26;
    const baseAttendanceBonus = editModeEnabled ? parseInt(document.getElementById("editableBaseAttendanceBonus").value) || 0 : 1000000;
    const penalty1Day = editModeEnabled ? parseInt(document.getElementById("editablePenalty1Day").value) || 0 : 200000;
    const penalty2Days = editModeEnabled ? parseInt(document.getElementById("editablePenalty2Days").value) || 0 : 300000;
    const penalty3Days = editModeEnabled ? parseInt(document.getElementById("editablePenalty3Days").value) || 0 : 500000;
    const penaltyRatio = editModeEnabled ? parseInt(document.getElementById("editablePenaltyRatio").value) || 0 : 1;
    const sundayBonus1 = editModeEnabled ? parseInt(document.getElementById("editableSundayBonus1").value) || 0 : 100000;
    const sundayBonus2 = editModeEnabled ? parseInt(document.getElementById("editableSundayBonus2").value) || 0 : 300000;
    const sundayBonus3 = editModeEnabled ? parseInt(document.getElementById("editableSundayBonus3").value) || 0 : 500000;
    const sundayBonus4 = editModeEnabled ? parseInt(document.getElementById("editableSundayBonus4").value) || 0 : 700000;

    let gioNuaNgay = 0;
    let validHalfDaysCount = 0;
    halfDays.forEach(item => {
        if (item.date) {
            validHalfDaysCount++;
            gioNuaNgay += item.type === "morning" ? 4.5 : 3.5;
        }
    });

    const totalBonus = bonuses.reduce((sum, b) => sum + (b.amount || 0), 0);
    const totalExtraAllowance = extraAllowances.reduce((sum, a) => sum + (a.amount || 0), 0);

    // Tính ngày công thực tế (không trừ nghỉ có phép)
    const actualWorkDaysCount = ngayCong - ngayLe - validHalfDaysCount;
    
    // Tính lương cơ bản
    const luongNgayThuong = (actualWorkDaysCount * 8 + gioNuaNgay + ngayLe * 8) * regularRate;
    const luongTangCa = otHours * otRate;
    const luongChuNhat = chuNhat * 8 * sundayRate;

    // Tính tiền cơm theo logic mới
    const totalWorkDays = actualWorkDaysCount + validHalfDaysCount + ngayLe;
    
    // Tính số ngày có tăng ca thực tế (đã trừ ngày công ty cho nghỉ)
    const totalOvertimeDays = Math.ceil(otHours / 8);
    const effectiveOvertimeDays = Math.max(0, totalOvertimeDays - validCompanyOffDays);
    
    // Mỗi ngày làm = 1 phần trưa, mỗi ngày tăng ca = 1 phần tối
    const soPhanCom = totalWorkDays + effectiveOvertimeDays;
    const tienCom = soPhanCom * mealCost;

    // Tính chuyên cần theo logic mới
    let chuyenCan = baseAttendanceBonus; // Bắt đầu với số tiền cơ bản
    
    // Trừ theo thang nghỉ có phép
    if (validOffDays === 1) {
        chuyenCan -= penalty1Day; // 1 ngày nghỉ = trừ theo cấu hình
    } else if (validOffDays === 2) {
        chuyenCan -= penalty2Days; // 2 ngày nghỉ = trừ theo cấu hình
    } else if (validOffDays >= 3) {
        chuyenCan -= penalty3Days; // 3+ ngày nghỉ = trừ theo cấu hình
    }
    
    // Trừ thêm theo tỷ lệ ngày công (nếu có)
    if (penaltyRatio > 0) {
        const penaltyPerDay = Math.round(baseAttendanceBonus / baseWorkDays);
        chuyenCan -= (validOffDays * penaltyPerDay * penaltyRatio);
    }
    
    // Nghỉ không phép = hết chuyên cần
    if (validNoPermissionDays > 0) {
        chuyenCan = 0;
    }
    
    // Đảm bảo không âm
    chuyenCan = Math.max(0, chuyenCan);

    let thuongCN = 0;
    if (chuNhat >= 4) {
        thuongCN = sundayBonus4; // 4+ chủ nhật = 700k
    } else if (chuNhat === 3) {
        thuongCN = sundayBonus3; // 3 chủ nhật = 500k
    } else if (chuNhat === 2) {
        thuongCN = sundayBonus2; // 2 chủ nhật = 300k
    } else if (chuNhat === 1) {
        thuongCN = sundayBonus1; // 1 chủ nhật = 100k
    }
    
    const tongLuong = luongNgayThuong + luongTangCa + luongChuNhat + tienCom + chuyenCan + allowance + thuongCN + totalBonus + totalExtraAllowance;

    const totalRegularHours = (actualWorkDaysCount * 8) + gioNuaNgay + (ngayLe * 8);
    const totalOvertimeHours = otHours;
    const totalSundayHours = chuNhat * 8;
    
    const grandTotalWorkingDays = actualWorkDaysCount + validHalfDaysCount + chuNhat;

    const result = document.getElementById("result");
    result.style.display = "block";
    result.innerHTML = `
        <div class="work-summary">
            <h3><i class="fas fa-calendar-check"></i> Tổng Hợp Công Việc</h3>
            <div class="summary-grid">
                <div class="summary-item highlight">
                    <i class="fas fa-calendar-day"></i>
                    <span><strong>Ngày công đủ:</strong> ${actualWorkDaysCount} ngày</span>
                </div>
                <div class="summary-item">
                    <i class="fas fa-clock"></i>
                    <span><strong>Nửa ngày:</strong> ${validHalfDaysCount} ngày (${gioNuaNgay}h)</span>
                </div>
                <div class="summary-item">
                    <i class="fas fa-calendar-times"></i>
                    <span><strong>Nghỉ có phép:</strong> ${validOffDays} ngày</span>
                </div>
                <div class="summary-item">
                    <i class="fas fa-ban"></i>
                    <span><strong>Nghỉ không phép:</strong> ${validNoPermissionDays} ngày</span>
                </div>
                <div class="summary-item highlight">
                    <i class="fas fa-building"></i>
                    <span><strong>Công ty cho nghỉ:</strong> ${validCompanyOffDays} ngày</span>
                </div>
                <div class="summary-item">
                    <i class="fas fa-star"></i>
                    <span><strong>Ngày lễ:</strong> ${ngayLe} ngày</span>
                </div>
                <div class="summary-item">
                    <i class="fas fa-sun"></i>
                    <span><strong>Chủ Nhật làm:</strong> ${chuNhat} ngày</span>
                </div>
                <div class="summary-item highlight">
                    <i class="fas fa-calendar-week"></i>
                    <span><strong>Tổng ngày làm:</strong> ${totalWorkDays} ngày</span>
                </div>
                <div class="summary-item highlight">
                    <i class="fas fa-clock"></i>
                    <span><strong>Tăng ca:</strong> ${effectiveOvertimeDays} ngày</span>
                </div>
            </div>
        </div>
        <hr>
        <div class="salary-breakdown">
            <h3><i class="fas fa-money-bill-wave"></i> Chi Tiết Lương</h3>
            <div class="salary-grid">
                <div class="salary-item highlight">
                    <i class="fas fa-calendar-day"></i>
                    <span><strong>Lương ngày thường & Lễ:</strong> ${formatCurrency(luongNgayThuong)} VND</span>
                </div>
                <div class="salary-item highlight">
                    <i class="fas fa-clock"></i>
                    <span><strong>Lương tăng ca:</strong> ${formatCurrency(luongTangCa)} VND</span>
                </div>
                <div class="salary-item">
                    <i class="fas fa-sun"></i>
                    <span><strong>Lương Chủ Nhật:</strong> ${formatCurrency(luongChuNhat)} VND</span>
                </div>
                <div class="salary-item highlight">
                    <i class="fas fa-utensils"></i>
                    <span><strong>Tiền cơm:</strong> ${formatCurrency(tienCom)} VND</span>
                </div>
                <div class="salary-item">
                    <i class="fas fa-trophy"></i>
                    <span><strong>Chuyên cần:</strong> ${formatCurrency(chuyenCan)} VND</span>
                </div>
                ${validNoPermissionDays > 0 ? `<div class="salary-item warning">
                    <i class="fas fa-exclamation-triangle"></i>
                    <span><em style="color: var(--danger-color);">⚠️ Nghỉ không phép = hết chuyên cần</em></span>
                </div>` : ''}
                <div class="salary-item">
                    <i class="fas fa-hand-holding-usd"></i>
                    <span><strong>Phụ cấp cố định:</strong> ${formatCurrency(allowance)} VND</span>
                </div>
                <div class="salary-item">
                    <i class="fas fa-sun"></i>
                    <span><strong>Thưởng Chủ Nhật:</strong> ${formatCurrency(thuongCN)} VND</span>
                </div>
                <div class="salary-item">
                    <i class="fas fa-gift"></i>
                    <span><strong>Thưởng thêm:</strong> ${formatCurrency(totalBonus)} VND</span>
                </div>
                <div class="salary-item">
                    <i class="fas fa-plus-circle"></i>
                    <span><strong>Phụ cấp thêm:</strong> ${formatCurrency(totalExtraAllowance)} VND</span>
                </div>
                ${bonuses.length > 0 && bonuses.some(b => b.description || b.amount > 0) ? `<div class="salary-item bonus-details">
                    <i class="fas fa-list"></i>
                    <span><strong>Chi tiết thưởng:</strong></span>
                    <div class="bonus-list">${bonuses.map(b => `<div class="bonus-item">${b.description ? `${b.description}: ${formatCurrency(b.amount)} VND` : `Thưởng: ${formatCurrency(b.amount)} VND`}</div>`).join('')}</div>
                </div>` : ''}
                ${extraAllowances.length > 0 && extraAllowances.some(a => a.description || a.amount > 0) ? `<div class="salary-item allowance-details">
                    <i class="fas fa-list"></i>
                    <span><strong>Chi tiết phụ cấp:</strong></span>
                    <div class="allowance-list">${extraAllowances.map(a => `<div class="allowance-item">${a.description ? `${a.description}: ${formatCurrency(a.amount)} VND` : `Phụ cấp: ${formatCurrency(a.amount)} VND`}</div>`).join('')}</div>
                </div>` : ''}
            </div>
        </div>
        <hr>
        <div class="summary-line">
            <strong>TỔNG LƯƠNG:</strong>
            <span style="color:#38a169; font-size: 1.2em; font-weight: bold;">${formatCurrency(tongLuong)} VND</span>
        </div>
        <div class="hours-summary">
            <h3><i class="fas fa-chart-bar"></i> Tổng Kết Giờ Làm Việc</h3>
            <div class="hours-grid">
                <div class="hours-item">
                    <i class="fas fa-clock"></i>
                    <span>Tổng giờ hành chính (gồm lễ):</span>
                    <strong>${totalRegularHours} giờ</strong>
                </div>
                <div class="hours-item">
                    <i class="fas fa-clock"></i>
                    <span>Tổng giờ tăng ca:</span>
                    <strong>${totalOvertimeHours} giờ</strong>
                </div>
                <div class="hours-item">
                    <i class="fas fa-sun"></i>
                    <span>Tổng giờ làm Chủ Nhật:</span>
                    <strong>${totalSundayHours} giờ</strong>
                </div>
                <div class="hours-item highlight">
                    <i class="fas fa-calendar-week"></i>
                    <span>Tổng ngày làm việc thực tế:</span>
                    <strong>${grandTotalWorkingDays} ngày</strong>
                </div>
                <div class="hours-item highlight">
                    <i class="fas fa-utensils"></i>
                    <span>Tổng phần cơm:</span>
                    <strong>${soPhanCom} phần</strong>
                    <em>${totalWorkDays} trưa + ${effectiveOvertimeDays} tối</em>
                </div>
            </div>
        </div>
    `;

    showNotification('Tính lương hoàn tất!', 'success');
}

// Calendar Functions
function renderCalendar() {
    const calendarMonths = document.getElementById("calendarMonths");
    const monthYear = document.getElementById("calendarMonthYear");
    
    if (!calendarMonths || !monthYear) {
        console.error('Calendar elements not found');
        return;
    }
    
    calendarMonths.innerHTML = "";

    let displayDate = new Date();
    const startValue = document.getElementById("startDate").value;
    const endValue = document.getElementById("endDate").value;
    const start = startValue ? new Date(startValue + 'T00:00:00') : null;
    const end = endValue ? new Date(endValue + 'T00:00:00') : null;
    
    if (start && !isNaN(start)) {
        displayDate = new Date(start);
    }
    displayDate.setMonth(currentCalendarDate.getMonth(), 1);
    displayDate.setFullYear(currentCalendarDate.getFullYear());

    const year = displayDate.getFullYear();
    const month = displayDate.getMonth();
    monthYear.textContent = `${month + 1}/${year}`;

    const monthDiv = document.createElement("div");
    monthDiv.className = "calendar-month";

    const grid = document.createElement("div");
    grid.className = "calendar-grid";
    
    console.log('Creating calendar for month:', month + 1, 'year:', year);
    
    const daysOfWeek = ["T2", "T3", "T4", "T5", "T6", "T7", "CN"];
    daysOfWeek.forEach(day => {
        const header = document.createElement("div");
        header.className = "calendar-day-header";
        header.textContent = day;
        grid.appendChild(header);
    });
    
    const firstDayIndex = (new Date(year, month, 1).getDay() + 6) % 7;
    const daysInMonth = new Date(year, month + 1, 0).getDate();
    
    const offDayDates = offDays.filter(o => o.date).map(o => o.date);
    const noPermissionDates = noPermissionDays.filter(n => n.date).map(n => n.date);
    const companyOffDates = companyOffDays.filter(c => c.date).map(c => c.date);
    const halfDayDetails = halfDays.filter(h => h.date);
    const sundayOffDates = sundayOffs.filter(s => s.date).map(s => s.date);

    for (let i = 0; i < firstDayIndex; i++) {
        const emptyDay = document.createElement("div");
        emptyDay.className = "calendar-day empty";
        grid.appendChild(emptyDay);
    }

    for (let day = 1; day <= daysInMonth; day++) {
        const date = new Date(year, month, day);
        const dateStr = toYYYYMMDD(date);
        const dayOfWeek = date.getDay();

        const dayDiv = document.createElement("div");
        dayDiv.className = "calendar-day";
        let details = "";

        if (start && end && date >= start && date <= end) {
            const holidayName = VIETNAMESE_HOLIDAYS[dateStr];

            if (holidayName) {
                dayDiv.classList.add("holiday");
                details = holidayName;
            } else if (noPermissionDates.includes(dateStr)) {
                dayDiv.classList.add("no-permission");
                details = "Nghỉ không phép";
            } else if (companyOffDates.includes(dateStr)) {
                dayDiv.classList.add("company-off");
                details = "Công ty cho nghỉ";
            } else if (offDayDates.includes(dateStr)) {
                dayDiv.classList.add("off");
                details = "Nghỉ có phép";
            } else if (dayOfWeek === 0) {
                if (sundayOffDates.includes(dateStr)) {
                    dayDiv.classList.add("sunday-off");
                    details = "CN nghỉ";
                } else {
                    dayDiv.classList.add("sunday");
                    details = "CN làm";
                }
            } else {
                const halfDay = halfDayDetails.find(h => h.date === dateStr);
                if (halfDay) {
                    dayDiv.classList.add("half-day");
                    details = halfDay.type === "morning" ? "Sáng (4.5h)" : "Chiều (3.5h)";
                } else {
                    dayDiv.classList.add("work");
                    details = "Làm";
                }
            }

            if (extraOvertimeDates.has(dateStr)) {
                dayDiv.classList.add("overtime");
                if (details) details += " (+2h)";
            }
        }

        dayDiv.innerHTML = `<span>${day}</span><div class="details">${details}</div>`;
        grid.appendChild(dayDiv);
    }

    monthDiv.appendChild(grid);
    calendarMonths.appendChild(monthDiv);
    
    console.log('Calendar rendered successfully with', daysInMonth, 'days');
}

function prevMonth() {
    currentCalendarDate.setMonth(currentCalendarDate.getMonth() - 1);
    renderCalendar();
}

function nextMonth() {
    currentCalendarDate.setMonth(currentCalendarDate.getMonth() + 1);
    renderCalendar();
}

// Notification System
function showNotification(message, type = 'info') {
    // Remove existing notifications
    const existingNotifications = document.querySelectorAll('.notification');
    existingNotifications.forEach(notification => notification.remove());

    const notification = document.createElement('div');
    notification.className = `notification notification-${type}`;
    notification.innerHTML = `
        <div class="notification-content">
            <i class="fas ${getNotificationIcon(type)}"></i>
            <span>${message}</span>
            <button onclick="this.parentElement.parentElement.remove()">
                <i class="fas fa-times"></i>
            </button>
        </div>
    `;

    // Add styles
    notification.style.cssText = `
        position: fixed;
        top: 20px;
        right: 20px;
        background: ${getNotificationColor(type)};
        color: white;
        padding: 1rem 1.5rem;
        border-radius: 8px;
        box-shadow: 0 4px 12px rgba(0, 0, 0, 0.15);
        z-index: 1000;
        animation: slideIn 0.3s ease;
        max-width: 400px;
    `;

    notification.querySelector('.notification-content').style.cssText = `
        display: flex;
        align-items: center;
        gap: 0.75rem;
    `;

    notification.querySelector('button').style.cssText = `
        background: none;
        border: none;
        color: white;
        cursor: pointer;
        padding: 0;
        margin-left: auto;
    `;

    document.body.appendChild(notification);

    // Auto remove after 5 seconds
    setTimeout(() => {
        if (notification.parentElement) {
            notification.remove();
        }
    }, 5000);
}

function getNotificationIcon(type) {
    switch (type) {
        case 'success': return 'fa-check-circle';
        case 'error': return 'fa-exclamation-circle';
        case 'warning': return 'fa-exclamation-triangle';
        default: return 'fa-info-circle';
    }
}

function getNotificationColor(type) {
    switch (type) {
        case 'success': return '#38a169';
        case 'error': return '#e53e3e';
        case 'warning': return '#d69e2e';
        default: return '#3182ce';
    }
}

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    const today = new Date();
    currentCalendarDate = new Date(today.getFullYear(), today.getMonth(), 1);
    
    // Load saved configuration first
    loadSalaryConfig();
    
    // Add event listeners
    document.getElementById("startDate").addEventListener("change", () => {
        updateOvertimeCalculationFields();
        updateCalendarToDateRange();
        renderCalendar();
    });
    
    document.getElementById("endDate").addEventListener("change", () => {
        updateOvertimeCalculationFields();
        updateCalendarToDateRange();
        renderCalendar();
    });
    
    // Employee info validation
    document.getElementById("employeeCode").addEventListener("blur", () => {
        const code = document.getElementById("employeeCode").value.trim();
        if (code && !validateEmployeeCode(code)) {
            showNotification('Mã công nhân phải có từ 3-10 ký tự.', 'warning');
        }
    });
    
    document.getElementById("phoneNumber").addEventListener("blur", () => {
        const phone = document.getElementById("phoneNumber").value.trim();
        if (phone && !validatePhoneNumber(phone)) {
            showNotification('Số điện thoại không hợp lệ (10-11 số).', 'warning');
        }
    });

    // Add event listeners for salary configuration inputs
    const salaryInputs = [
        "editableRegularRate", "editableOtRate", "editableSundayRate",
        "editableAllowance", "editableMealCost", "editableBaseWorkDays",
        "editableBaseAttendanceBonus", "editablePenalty1Day", "editablePenalty2Days",
        "editablePenalty3Days", "editablePenaltyRatio", "editableSundayBonus1", 
        "editableSundayBonus2", "editableSundayBonus3", "editableSundayBonus4"
    ];
    
    salaryInputs.forEach(inputId => {
        const input = document.getElementById(inputId);
        if (input) {
            input.addEventListener('change', saveSalaryConfig);
            input.addEventListener('blur', saveSalaryConfig);
        }
    });

    // Initialize
    updateOvertimeCalculationFields();
    
    // Set default dates if not set
    if (!document.getElementById("startDate").value) {
        const today = new Date();
        const firstDay = new Date(today.getFullYear(), today.getMonth(), 1);
        const lastDay = new Date(today.getFullYear(), today.getMonth() + 1, 0);
        document.getElementById("startDate").value = toYYYYMMDD(firstDay);
        document.getElementById("endDate").value = toYYYYMMDD(lastDay);
    }
    
    renderCalendar();
    
    // Add CSS for notifications
    const style = document.createElement('style');
    style.textContent = `
        @keyframes slideIn {
            from { transform: translateX(100%); opacity: 0; }
            to { transform: translateX(0); opacity: 1; }
        }
    `;
    document.head.appendChild(style);
    
    // Show notification that config is loaded
    const savedConfig = localStorage.getItem('salaryConfig');
    if (savedConfig) {
        showNotification('📋 Cấu hình lương đã được tải từ bộ nhớ!', 'success');
    }
});

// Function to update calendar to show the date range
function updateCalendarToDateRange() {
    const startValue = document.getElementById("startDate").value;
    const endValue = document.getElementById("endDate").value;
    
    if (startValue && endValue) {
        const start = new Date(startValue);
        const end = new Date(endValue);
        
        if (!isNaN(start) && !isNaN(end)) {
            // Set calendar to show the month of start date
            currentCalendarDate = new Date(start.getFullYear(), start.getMonth(), 1);
        }
    }
}

// Function to save calendar as image
function saveCalendarImage() {
    const calendarContainer = document.getElementById('calendarContainer');
    
    if (!calendarContainer) {
        showNotification('Không tìm thấy lịch làm việc.', 'error');
        return;
    }

    // Show loading notification
    showNotification('Đang tạo ảnh lịch làm việc...', 'info');

    // Use html2canvas to capture the calendar
    if (typeof html2canvas !== 'undefined') {
        html2canvas(calendarContainer, {
            backgroundColor: '#ffffff',
            scale: 2,
            useCORS: true,
            allowTaint: true,
            width: calendarContainer.offsetWidth,
            height: calendarContainer.offsetHeight
        }).then(canvas => {
            // Create download link
            const link = document.createElement('a');
            link.download = `lich-lam-viec-${new Date().toISOString().split('T')[0]}.png`;
            link.href = canvas.toDataURL();
            link.click();
            
            showNotification('Đã lưu ảnh lịch làm việc thành công!', 'success');
        }).catch(error => {
            console.error('Error saving calendar image:', error);
            showNotification('Có lỗi khi lưu ảnh. Vui lòng thử lại.', 'error');
        });
    } else {
        // Fallback: try to use browser's built-in screenshot
        try {
            // Create a temporary canvas
            const canvas = document.createElement('canvas');
            const ctx = canvas.getContext('2d');
            
            // Set canvas size
            canvas.width = calendarContainer.offsetWidth * 2;
            canvas.height = calendarContainer.offsetHeight * 2;
            
            // Fill with white background
            ctx.fillStyle = '#ffffff';
            ctx.fillRect(0, 0, canvas.width, canvas.height);
            
            // Try to draw the calendar content
            const data = `<svg xmlns="http://www.w3.org/2000/svg" width="${canvas.width}" height="${canvas.height}">
                <foreignObject width="100%" height="100%">
                    <div xmlns="http://www.w3.org/1999/xhtml">
                        ${calendarContainer.outerHTML}
                    </div>
                </foreignObject>
            </svg>`;
            
            const img = new Image();
            img.onload = function() {
                ctx.drawImage(img, 0, 0);
                const link = document.createElement('a');
                link.download = `lich-lam-viec-${new Date().toISOString().split('T')[0]}.png`;
                link.href = canvas.toDataURL();
                link.click();
                showNotification('Đã lưu ảnh lịch làm việc thành công!', 'success');
            };
            img.src = 'data:image/svg+xml;base64,' + btoa(data);
            
        } catch (error) {
            console.error('Error with fallback method:', error);
            showNotification('Không thể lưu ảnh. Vui lòng cài đặt html2canvas hoặc sử dụng tính năng chụp màn hình của trình duyệt.', 'warning');
        }
    }
}