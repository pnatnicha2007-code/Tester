// Created on iPad.
document.addEventListener('DOMContentLoaded', () => {
    // Initial setup for all tools
    initializeResistorCalculator();
    convertTemperature();
    setupTotalResistanceInputs(2);
    calculateTotalResistance();
    
    // Show the cover page on load
    showPage('cover-page');
});

// =================================================================
// SPA (Single Page Application) Logic for View Switching
// =================================================================

/**
 * สลับการแสดงผลหน้าเว็บไซต์ตาม ID ที่กำหนด
 * @param {string} pageId - ID ของ section ที่ต้องการแสดงผล
 */
function showPage(pageId) {
    document.querySelectorAll('.page-section').forEach(section => {
        section.classList.remove('active');
    });
    document.getElementById(pageId).classList.add('active');
    
    // Scroll to top when switching pages for better UX
    window.scrollTo({ top: 0, behavior: 'smooth' });
}


// =================================================================
// 1. เครื่องคำนวณรหัสสีตัวต้านทาน (รองรับ 4 และ 5 แถบ)
// =================================================================

const colorMap = {
    Black: { value: 0, multiplier: 1, tolerance: 0 },
    Brown: { value: 1, multiplier: 10, tolerance: 0.01 },
    Red: { value: 2, multiplier: 100, tolerance: 0.02 },
    Orange: { value: 3, multiplier: 1000, tolerance: 0 },
    Yellow: { value: 4, multiplier: 10000, tolerance: 0 },
    Green: { value: 5, multiplier: 100000, tolerance: 0.005 },
    Blue: { value: 6, multiplier: 1000000, tolerance: 0.0025 },
    Violet: { value: 7, multiplier: 10000000, tolerance: 0.001 },
    Gray: { value: 8, multiplier: 100000000, tolerance: 0.0005 },
    White: { value: 9, multiplier: 1000000000, tolerance: 0 },
    Gold: { value: -1, multiplier: 0.1, tolerance: 0.05 },
    Silver: { value: -2, multiplier: 0.01, tolerance: 0.10 },
    None: { value: -3, multiplier: 0, tolerance: 0.20 }
};

const bandValueColors = ['Black', 'Brown', 'Red', 'Orange', 'Yellow', 'Green', 'Blue', 'Violet', 'Gray', 'White'];
const multiplierColors = bandValueColors.concat(['Gold', 'Silver']);
const toleranceColors = ['Brown', 'Red', 'Green', 'Blue', 'Violet', 'Gray', 'Gold', 'Silver', 'None'];

/**
 * สร้าง HTML สำหรับ Select Box ของแถบสี
 */
function createColorSelect(id, colors, defaultValue) {
    let html = `<select id="${id}" onchange="calculateResistorValue()" class="glass-input">`;
    colors.forEach(color => {
        html += `<option value="${color}" ${color === defaultValue ? 'selected' : ''}>${color}</option>`;
    });
    html += `</select>`;
    return html;
}

/**
 * สร้าง UI สำหรับโหมด 4 หรือ 5 แถบ
 */
function toggleResistorMode(mode) {
    const container = document.getElementById('resistor-ui-container');
    container.innerHTML = '';
    
    let html = `
        <div class="input-group">
            <label for="band1">แถบที่ 1 (ตัวเลข):</label>
            ${createColorSelect('band1', bandValueColors, 'Brown')}
        </div>
        <div class="input-group">
            <label for="band2">แถบที่ 2 (ตัวเลข):</label>
            ${createColorSelect('band2', bandValueColors, 'Black')}
        </div>
    `;

    if (mode === '5') {
        html += `
            <div class="input-group">
                <label for="band3">แถบที่ 3 (ตัวเลข):</label>
                ${createColorSelect('band3', bandValueColors, 'Black')}
            </div>
        `;
    }

    const multiplierBand = mode === '4' ? 'แถบที่ 3' : 'แถบที่ 4';
    const toleranceBand = mode === '4' ? 'แถบที่ 4' : 'แถบที่ 5';

    html += `
        <div class="input-group">
            <label for="multiplier">${multiplierBand} (ตัวคูณ):</label>
            ${createColorSelect('multiplier', multiplierColors, 'Red')}
        </div>
        <div class="input-group">
            <label for="tolerance">${toleranceBand} (ความคลาดเคลื่อน):</label>
            ${createColorSelect('tolerance', toleranceColors, 'Gold')}
        </div>
    `;
    
    container.innerHTML = html;
    calculateResistorValue();
}

function initializeResistorCalculator() {
    // Initial display is 4-band
    toggleResistorMode('4');
}

/**
 * คำนวณค่าความต้านทาน (รองรับ 4 และ 5 แถบ)
 */
function calculateResistorValue() {
    const mode = document.getElementById('resistor-band-mode')?.value || '4';
    const band1Color = document.getElementById('band1')?.value;
    const band2Color = document.getElementById('band2')?.value;
    const band3Color = document.getElementById('band3')?.value; // Only for 5-band
    const multiplierColor = document.getElementById('multiplier')?.value;
    const toleranceColor = document.getElementById('tolerance')?.value;

    const v1 = colorMap[band1Color]?.value || 0;
    const v2 = colorMap[band2Color]?.value || 0;
    const v3 = mode === '5' ? (colorMap[band3Color]?.value || 0) : 0;
    const multiplier = colorMap[multiplierColor]?.multiplier || 0;
    const tolerance = colorMap[toleranceColor]?.tolerance || 0;

    if (v1 < 0 || v2 < 0 || multiplier === 0) {
        document.getElementById('resistor-result').textContent = 'ค่าไม่ถูกต้อง';
        return;
    }

    let baseResistance;
    let bandsToDisplay = [];
    
    if (mode === '4') {
        baseResistance = (v1 * 10 + v2);
        bandsToDisplay = [band1Color, band2Color, multiplierColor, toleranceColor];
    } else { // 5-band
        baseResistance = (v1 * 100 + v2 * 10 + v3);
        bandsToDisplay = [band1Color, band2Color, band3Color, multiplierColor, toleranceColor];
    }
    
    let resistance = baseResistance * multiplier;

    // Formatting unit
    let unit = 'Ω';
    let displayResistance = resistance;
    let tolerancePercent = (tolerance * 100).toFixed(2);

    if (resistance >= 1000000) {
        displayResistance = (resistance / 1000000).toFixed(2);
        unit = 'MΩ';
    } else if (resistance >= 1000) {
        displayResistance = (resistance / 1000).toFixed(2);
        unit = 'kΩ';
    } else {
        displayResistance = resistance.toFixed(2);
    }
    
    document.getElementById('resistor-result').textContent = `${displayResistance} ${unit}`;
    document.getElementById('resistor-tolerance-result').textContent = `ความคลาดเคลื่อน: ± ${tolerancePercent}%`;
    
    // Update visual bands
    const displayContainer = document.getElementById('resistor-bands-display');
    displayContainer.innerHTML = '';
    bandsToDisplay.forEach((color, index) => {
        const bandDiv = document.createElement('div');
        bandDiv.className = `resistor-band band-${color}`;
        bandDiv.title = color;
        // Add spacing before tolerance band
        if (index === bandsToDisplay.length - 1) { 
            bandDiv.style.marginLeft = '25px';
        }
        displayContainer.appendChild(bandDiv);
    });
}


// =================================================================
// 2. เครื่องแปลงหน่วยอุณหภูมิ
// =================================================================

/**
 * แปลงหน่วยอุณหภูมิระหว่าง C, F, K, R และอัปเดต UI
 */
function convertTemperature() {
    const inputValue = parseFloat(document.getElementById('temp-value').value);
    const inputUnit = document.getElementById('temp-unit').value;
    
    if (isNaN(inputValue)) return;

    let C, F, K, R;

    // 1. Convert input to Celsius (base for calculation)
    switch (inputUnit) {
        case 'C': C = inputValue; break;
        case 'F': C = (inputValue - 32) * 5 / 9; break;
        case 'K': C = inputValue - 273.15; break;
        case 'R': C = (inputValue - 491.67) * 5 / 9; break;
    }

    // 2. Convert Celsius to all other units
    F = (C * 9 / 5) + 32;
    K = C + 273.15;
    R = (C + 273.15) * 9 / 5;

    // 3. Display results (2 decimal places)
    document.getElementById('res-C').textContent = C.toFixed(2);
    document.getElementById('res-F').textContent = F.toFixed(2);
    document.getElementById('res-K').textContent = K.toFixed(2);
    document.getElementById('res-R').textContent = R.toFixed(2);
    
    // 4. Update visual display (Thermometer)
    updateThermometer(C, F, K, R);
}

/**
 * อัปเดตการแสดงผลเชิงภาพด้วยหลอดวัดอุณหภูมิ
 */
function updateThermometer(C, F, K, R) {
    const minC = -20; // Lower reference bound
    const maxC = 100; // Upper reference bound
    
    // Calculate fill percentage based on Celsius value
    const clampedC = Math.min(Math.max(C, minC), maxC);
    const percentFill = ((clampedC - minC) / (maxC - minC)) * 100;

    const therms = [
        { id: 'therm-C', temp: C.toFixed(0) + '°C' },
        { id: 'therm-F', temp: F.toFixed(0) + '°F' },
        { id: 'therm-K', temp: K.toFixed(0) + 'K' },
        { id: 'therm-R', temp: R.toFixed(0) + '°R' }
    ];

    therms.forEach(item => {
        const element = document.getElementById(item.id);
        // Use CSS variable to control the fill height
        element.style.setProperty('--fill-percent', `${Math.max(0, percentFill)}%`);
        element.title = `${item.temp}`;
        
        // Dynamic pseudo-element for fill (relies on CSS for gradient)
    });
}


// =================================================================
// 3. เครื่องคำนวณความต้านทานรวม
// =================================================================

let resistorCount = 0;

/**
 * สร้างช่องใส่ค่าตัวต้านทานเริ่มต้น
 */
function setupTotalResistanceInputs(initialCount) {
    const inputsDiv = document.getElementById('resistor-inputs');
    inputsDiv.innerHTML = '';
    resistorCount = 0;
    for(let i = 0; i < initialCount; i++) {
        addResistorInput(10); // Start with 10 ohm
    }
}

/**
 * เพิ่มช่องป้อนค่าตัวต้านทาน
 */
function addResistorInput(initialValue = 10) {
    resistorCount++;
    const inputsDiv = document.getElementById('resistor-inputs');
    const newRow = document.createElement('div');
    newRow.classList.add('resistor-input-row');
    newRow.innerHTML = `
        <label>R${resistorCount} (Ω):</label>
        <input type="number" value="${initialValue}" min="0" oninput="calculateTotalResistance()" class="glass-input">
    `;
    inputsDiv.appendChild(newRow);
    calculateTotalResistance();
}

/**
 * ลบช่องป้อนค่าตัวต้านทาน
 */
function removeResistorInput() {
    const inputsDiv = document.getElementById('resistor-inputs');
    if (resistorCount > 2) { // Allow minimum of 2 resistors
        inputsDiv.removeChild(inputsDiv.lastChild);
        resistorCount--;
        calculateTotalResistance();
    } else {
        alert('ต้องมีตัวต้านทานอย่างน้อย 2 ตัว');
    }
}

/**
 * คำนวณความต้านทานรวม
 */
function calculateTotalResistance() {
    const circuitType = document.getElementById('circuit-type')?.value;
    const inputs = document.querySelectorAll('#resistor-inputs input[type="number"]');
    
    // Get all valid resistance values
    const resistances = Array.from(inputs)
        .map(input => parseFloat(input.value))
        .filter(value => !isNaN(value) && value > 0);

    if (resistances.length < 2) {
        document.getElementById('total-resistance-result').textContent = '0 Ω';
        return;
    }

    let totalResistance = 0;

    if (circuitType === 'series') {
        // อนุกรม: R_รวม = R1 + R2 + ... + Rn
        totalResistance = resistances.reduce((sum, current) => sum + current, 0);
    } else if (circuitType === 'parallel') {
        // ขนาน: 1/R_รวม = 1/R1 + 1/R2 + ... + 1/Rn
        const inverseSum = resistances.reduce((sum, current) => sum + (1 / current), 0);
        totalResistance = 1 / inverseSum;
    }

    // Display result (2 decimal places)
    document.getElementById('total-resistance-result').textContent = `${totalResistance.toFixed(2)} Ω`;
}
