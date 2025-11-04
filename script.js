// 手機資料庫
let phonesData = [];

// 載入手機資料
async function loadPhonesData() {
    try {
        const response = await fetch('phones.json');
        phonesData = await response.json();
    } catch (error) {
        console.error('載入手機資料失敗:', error);
        // 如果載入失敗，使用內嵌資料
        phonesData = [
            {
                "id": 1,
                "name": "iPhone 12",
                "brand": "iPhone",
                "price": 15000,
                "screenSize": "medium",
                "storage": 128,
                "battery": "normal",
                "features": ["camera", "business", "gaming"],
                "description": "優秀的拍照功能，A14 晶片性能強勁"
            },
            {
                "id": 4,
                "name": "OPPO A78",
                "brand": "OPPO",
                "price": 8000,
                "screenSize": "large",
                "storage": 128,
                "battery": "long",
                "features": ["elderly", "basic", "camera"],
                "description": "大螢幕、長續航，適合長輩使用"
            }
        ];
    }
}

// 計算媒合分數
function calculateMatchScore(phone, requirements) {
    let score = 0;
    let maxScore = 0;

    // 預算匹配 (30分)
    maxScore += 30;
    const budget = parseInt(requirements.budget);
    if (budget >= 20001) {
        // 20,000元以上，所有手機都符合
        score += 30;
    } else if (budget >= 15000) {
        // 15,000-20,000元
        if (phone.price >= 15000 && phone.price <= 20000) {
            score += 30;
        } else if (phone.price >= 10000 && phone.price < 15000) {
            score += 20;
        } else if (phone.price > 20000 && phone.price <= 25000) {
            score += 15;
        }
    } else if (budget >= 10000) {
        // 10,000-15,000元
        if (phone.price >= 10000 && phone.price < 15000) {
            score += 30;
        } else if (phone.price >= 8000 && phone.price < 10000) {
            score += 20;
        } else if (phone.price >= 15000 && phone.price <= 18000) {
            score += 15;
        }
    } else if (budget >= 5000) {
        // 5,000-10,000元
        if (phone.price >= 5000 && phone.price < 10000) {
            score += 30;
        } else if (phone.price >= 3000 && phone.price < 5000) {
            score += 20;
        } else if (phone.price >= 10000 && phone.price <= 12000) {
            score += 15;
        }
    } else {
        // 5,000元以下
        if (phone.price < 5000) {
            score += 30;
        } else if (phone.price >= 5000 && phone.price < 7000) {
            score += 20;
        }
    }

    // 主要用途匹配 (30分)
    maxScore += 30;
    const usages = requirements.usage || [];
    if (usages.length > 0) {
        const matchedFeatures = usages.filter(usage => phone.features.includes(usage));
        if (matchedFeatures.length > 0) {
            score += (matchedFeatures.length / usages.length) * 30;
        }
    } else {
        score += 30; // 如果沒有選擇，給所有手機滿分
    }

    // 品牌匹配 (15分)
    maxScore += 15;
    const brands = requirements.brand || [];
    if (brands.length === 0 || brands.includes('none')) {
        score += 15; // 不限品牌，所有手機都符合
    } else if (brands.includes(phone.brand)) {
        score += 15;
    }

    // 螢幕尺寸匹配 (10分)
    maxScore += 10;
    if (requirements.screenSize === 'none' || !requirements.screenSize) {
        score += 10;
    } else if (phone.screenSize === requirements.screenSize) {
        score += 10;
    } else if (
        (requirements.screenSize === 'large' && phone.screenSize === 'medium') ||
        (requirements.screenSize === 'medium' && phone.screenSize === 'large')
    ) {
        score += 5; // 接近匹配
    }

    // 儲存空間匹配 (10分)
    maxScore += 10;
    const requiredStorage = parseInt(requirements.storage);
    if (phone.storage >= requiredStorage) {
        score += 10;
    } else if (phone.storage >= requiredStorage * 0.5) {
        score += 5; // 接近匹配
    }

    // 電池續航匹配 (5分)
    maxScore += 5;
    if (requirements.battery === 'none' || !requirements.battery) {
        score += 5;
    } else if (phone.battery === requirements.battery) {
        score += 5;
    } else if (requirements.battery === 'long' && phone.battery === 'normal') {
        score += 2; // 部分匹配
    }

    // 機況匹配 (15分)
    maxScore += 15;
    const condition = requirements.condition;
    const phoneCondition = phone.condition || 'non-refurbished'; // 預設為非整新機
    
    if (!condition || condition === 'both') {
        // 都可以，給所有手機滿分
        score += 15;
    } else if (condition === 'refurbished' && phoneCondition === 'refurbished') {
        // 選擇整新機，且手機是整新機
        score += 15;
    } else if (condition === 'non-refurbished' && phoneCondition === 'non-refurbished') {
        // 選擇非整新機，且手機是非整新機
        score += 15;
    } else {
        // 不符合，不加分
        score += 0;
    }

    // 計算百分比分數
    const percentageScore = (score / maxScore) * 100;
    return Math.round(percentageScore);
}

// 判斷媒合等級
function getMatchLevel(score) {
    if (score >= 70) return 'high';
    if (score >= 50) return 'medium';
    return 'low';
}

// 顯示媒合結果
function displayResults(matchedPhones) {
    const resultsSection = document.getElementById('resultsSection');
    const resultsContainer = document.getElementById('resultsContainer');

    if (matchedPhones.length === 0) {
        resultsContainer.innerHTML = `
            <div class="no-results">
                <div class="no-results-icon">🔍</div>
                <h3>找不到符合條件的手機</h3>
                <p>請嘗試調整您的需求條件，或聯絡我們為您尋找更適合的手機。</p>
            </div>
        `;
    } else {
        resultsContainer.innerHTML = matchedPhones.map(phone => {
            const matchLevel = getMatchLevel(phone.matchScore);
            const matchClass = matchLevel === 'high' ? 'high-match' : matchLevel === 'medium' ? 'medium-match' : '';
            
            return `
                <div class="phone-card ${matchClass}">
                    <span class="match-score ${matchLevel}">媒合度 ${phone.matchScore}%</span>
                    <h3 class="phone-name">${phone.name}</h3>
                    <p class="phone-brand">品牌：${phone.brand}</p>
                    <p class="phone-price">NT$ ${phone.price.toLocaleString()}</p>
                    <div class="phone-specs">
                        <div class="spec-item">
                            <span class="spec-label">螢幕尺寸</span>
                            <span class="spec-value">${getScreenSizeText(phone.screenSize)}</span>
                        </div>
                        <div class="spec-item">
                            <span class="spec-label">儲存空間</span>
                            <span class="spec-value">${phone.storage}GB</span>
                        </div>
                        <div class="spec-item">
                            <span class="spec-label">電池續航</span>
                            <span class="spec-value">${getBatteryText(phone.battery)}</span>
                        </div>
                        <div class="spec-item">
                            <span class="spec-label">機況</span>
                            <span class="spec-value">${getConditionText(phone.condition)}</span>
                        </div>
                    </div>
                    <p style="margin: 15px 0; color: #666; font-size: 0.9rem;">${phone.description}</p>
                    <div class="phone-features">
                        <div class="features-title">適合用途：</div>
                        <div class="feature-tags">
                            ${phone.features.map(feature => `<span class="feature-tag">${getFeatureText(feature)}</span>`).join('')}
                        </div>
                    </div>
                    <button class="contact-btn" onclick="contactSeller(${phone.id})">我要媒合</button>
                </div>
            `;
        }).join('');
    }

    resultsSection.style.display = 'block';
    resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' });
}

// 輔助函數：取得螢幕尺寸文字
function getScreenSizeText(size) {
    const sizeMap = {
        'small': '小（5.5吋以下）',
        'medium': '中（5.5-6.5吋）',
        'large': '大（6.5吋以上）'
    };
    return sizeMap[size] || size;
}

// 輔助函數：取得電池文字
function getBatteryText(battery) {
    const batteryMap = {
        'normal': '一般（可使用一天）',
        'long': '長效（可使用兩天以上）'
    };
    return batteryMap[battery] || battery;
}

// 輔助函數：取得機況文字
function getConditionText(condition) {
    const conditionMap = {
        'refurbished': '🔄 整新機',
        'non-refurbished': '📱 非整新機'
    };
    return conditionMap[condition] || '📱 非整新機';
}

// 輔助函數：取得功能文字
function getFeatureText(feature) {
    const featureMap = {
        'camera': '📷 拍照',
        'elderly': '👴 老人機',
        'gaming': '🎮 遊戲',
        'business': '💼 商務',
        'basic': '📞 基本',
        'student': '📚 學生'
    };
    return featureMap[feature] || feature;
}

// 聯絡賣家
function contactSeller(phoneId) {
    const phone = phonesData.find(p => p.id === phoneId);
    if (phone) {
        alert(`聯絡賣家：${phone.name}\n\n請撥打客服專線：0800-XXX-XXX\n或發送郵件至：service@example.com\n\n手機編號：${phone.id}`);
    }
}

// 表單提交處理
document.getElementById('requirementsForm').addEventListener('submit', function(e) {
    e.preventDefault();

    // 收集表單資料
    const formData = new FormData(this);
    const requirements = {
        budget: formData.get('budget'),
        condition: formData.get('condition'),
        usage: formData.getAll('usage'),
        brand: formData.getAll('brand'),
        screenSize: formData.get('screenSize'),
        storage: formData.get('storage'),
        battery: formData.get('battery')
    };

    // 計算每個手機的媒合分數
    const matchedPhones = phonesData.map(phone => ({
        ...phone,
        matchScore: calculateMatchScore(phone, requirements)
    }))
    .filter(phone => phone.matchScore > 0) // 只顯示有分數的手機
    .sort((a, b) => b.matchScore - a.matchScore) // 按分數排序
    .slice(0, 12); // 最多顯示12個結果

    // 顯示結果
    displayResults(matchedPhones);
});

// 頁面載入時載入手機資料
document.addEventListener('DOMContentLoaded', loadPhonesData);

// 頁籤切換功能
document.addEventListener('DOMContentLoaded', function() {
    const tabButtons = document.querySelectorAll('.tab-btn');
    const tabContents = document.querySelectorAll('.tab-content');

    tabButtons.forEach(button => {
        button.addEventListener('click', function() {
            const targetTab = this.getAttribute('data-tab');

            // 移除所有 active 類別
            tabButtons.forEach(btn => btn.classList.remove('active'));
            tabContents.forEach(content => content.classList.remove('active'));

            // 添加 active 類別到當前選中的頁籤
            this.classList.add('active');
            document.getElementById(targetTab + 'Tab').classList.add('active');
        });
    });
});

// 設定預約日期的最小日期為今天，並預設為今天
document.addEventListener('DOMContentLoaded', function() {
    function setMinToday(inputId) {
        const input = document.getElementById(inputId);
        if (!input) return;
        const today = new Date();
        const yyyy = today.getFullYear();
        const mm = String(today.getMonth() + 1).padStart(2, '0');
        const dd = String(today.getDate()).padStart(2, '0');
        const iso = `${yyyy}-${mm}-${dd}`;
        input.min = iso;
        if (!input.value) input.value = iso;
    }
    setMinToday('buyerDate');
    setMinToday('sellerDate');
});

// 門市資料
const storeData = {
    'taipei101': {
        name: '台北101門市',
        address: '地址：台北市信義區市府路45號',
        phone: '電話：02-8101-8888',
        hours: '營業時間：週一至週日 11:00-22:00'
    },
    'xinyi': {
        name: '信義威秀門市',
        address: '地址：台北市信義區松壽路20號',
        phone: '電話：02-8780-8888',
        hours: '營業時間：週一至週日 11:00-23:00'
    },
    'zhongshan': {
        name: '中山站門市',
        address: '地址：台北市中山區南京西路12號',
        phone: '電話：02-2567-8888',
        hours: '營業時間：週一至週日 10:00-22:00'
    },
    'ximen': {
        name: '西門町門市',
        address: '地址：台北市萬華區漢中街50號',
        phone: '電話：02-2381-8888',
        hours: '營業時間：週一至週日 10:00-22:00'
    },
    'banqiao': {
        name: '板橋車站門市',
        address: '地址：新北市板橋區縣民大道二段7號',
        phone: '電話：02-8969-8888',
        hours: '營業時間：週一至週日 10:00-22:00'
    },
    'taoyuan': {
        name: '桃園機場門市',
        address: '地址：桃園市大園區航站南路15號',
        phone: '電話：03-398-8888',
        hours: '營業時間：週一至週日 06:00-23:00'
    },
    'hsinchu': {
        name: '新竹巨城門市',
        address: '地址：新竹市東區中央路229號',
        phone: '電話：03-623-8888',
        hours: '營業時間：週一至週日 11:00-22:00'
    },
    'taichung': {
        name: '台中一中門市',
        address: '地址：台中市北區三民路三段161號',
        phone: '電話：04-2225-8888',
        hours: '營業時間：週一至週日 10:00-22:00'
    },
    'tainan': {
        name: '台南新光門市',
        address: '地址：台南市中西區中山路162號',
        phone: '電話：06-223-8888',
        hours: '營業時間：週一至週日 11:00-22:00'
    },
    'kaohsiung': {
        name: '高雄夢時代門市',
        address: '地址：高雄市前鎮區中華五路789號',
        phone: '電話：07-970-8888',
        hours: '營業時間：週一至週日 11:00-22:00'
    }
};

// 門市選擇處理
document.addEventListener('DOMContentLoaded', function() {
    const storeSelect = document.getElementById('storeSelect');
    const storeInfo = document.getElementById('storeInfo');
    const storeAddress = document.getElementById('storeAddress');
    const storePhone = document.getElementById('storePhone');
    const storeHours = document.getElementById('storeHours');

    if (storeSelect) {
        storeSelect.addEventListener('change', function() {
            const selectedStore = this.value;
            if (selectedStore && storeData[selectedStore]) {
                const store = storeData[selectedStore];
                storeAddress.textContent = store.address;
                storePhone.textContent = store.phone;
                storeHours.textContent = store.hours;
                storeInfo.style.display = 'block';
                storeInfo.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
            } else {
                storeInfo.style.display = 'none';
            }
        });
    }
});

// 整新機選擇處理
document.addEventListener('DOMContentLoaded', function() {
    const refurbishedInputs = document.querySelectorAll('input[name="refurbished"]');
    const phoneModelGroup = document.getElementById('phoneModelGroup');
    const phoneModelSelect = document.getElementById('phoneModelSelect');

    refurbishedInputs.forEach(input => {
        input.addEventListener('change', function() {
            if (this.value === 'no') {
                phoneModelGroup.style.display = 'block';
                phoneModelSelect.setAttribute('required', 'required');
            } else {
                phoneModelGroup.style.display = 'none';
                phoneModelSelect.removeAttribute('required');
                phoneModelSelect.value = '';
            }
        });
    });
});

// 賣家表單提交處理
document.addEventListener('DOMContentLoaded', function() {
    const sellerForm = document.getElementById('sellerForm');
    
    if (sellerForm) {
        sellerForm.addEventListener('submit', function(e) {
            e.preventDefault();

            const formData = new FormData(this);
            const store = formData.get('store');
            const refurbished = formData.get('refurbished');
            const phoneModel = formData.get('phoneModel');
            const appointmentDate = formData.get('appointmentDate');

            let message = '✓ 提交成功！\n\n';
            message += `是否加購整新：${refurbished === 'yes' ? '加購' : '現況出售'}\n`;
            if (appointmentDate) {
                message += `預約日期：${appointmentDate}\n`;
            }
            message += `選擇門市：${storeData[store]?.name || store}\n`;
            
            if (refurbished === 'no' && phoneModel) {
                message += `手機機型：${phoneModelSelect.options[phoneModelSelect.selectedIndex].text}\n`;
            }

            message += '\n我們會盡快與您聯繫，感謝您的使用！';

            alert(message);
            
            // 重置表單
            this.reset();
            document.getElementById('storeInfo').style.display = 'none';
            document.getElementById('phoneModelGroup').style.display = 'none';
            document.getElementById('priceEstimate').style.display = 'none';
        });
    }
});

// 一鍵估價功能
document.addEventListener('DOMContentLoaded', function() {
    const estimateBtn = document.getElementById('estimateBtn');
    const priceEstimate = document.getElementById('priceEstimate');
    const priceValue = document.getElementById('priceValue');
    const priceNote = document.getElementById('priceNote');
    const phoneModelSelect = document.getElementById('phoneModelSelect');

    // 手機價格參考資料（基於 phones.json）
    const phonePriceMap = {
        'iPhone15': { base: 25000, brand: 'iPhone' },
        'iPhone14': { base: 20000, brand: 'iPhone' },
        'iPhone13': { base: 15000, brand: 'iPhone' },
        'iPhone12': { base: 12000, brand: 'iPhone' },
        'iPhone11': { base: 8000, brand: 'iPhone' },
        'iPhoneSE': { base: 10000, brand: 'iPhone' },
        'S23': { base: 22000, brand: 'Samsung' },
        'S22': { base: 18000, brand: 'Samsung' },
        'S21': { base: 14000, brand: 'Samsung' },
        'A54': { base: 10000, brand: 'Samsung' },
        'A34': { base: 7000, brand: 'Samsung' },
        'FindX5': { base: 15000, brand: 'OPPO' },
        'Reno10': { base: 12000, brand: 'OPPO' },
        'A78': { base: 7000, brand: 'OPPO' },
        'X90': { base: 17000, brand: 'vivo' },
        'Y78': { base: 8000, brand: 'vivo' },
        'Y36': { base: 6000, brand: 'vivo' },
        '13T': { base: 13000, brand: 'Xiaomi' },
        '13Lite': { base: 9500, brand: 'Xiaomi' },
        'RedmiNote12': { base: 6000, brand: 'Xiaomi' },
        'Zenfone10': { base: 16000, brand: 'ASUS' },
        'ROGPhone6': { base: 20000, brand: 'ASUS' }
    };

    if (estimateBtn) {
        estimateBtn.addEventListener('click', function() {
            const refurbished = document.querySelector('input[name="refurbished"]:checked');
            const phoneModel = phoneModelSelect ? phoneModelSelect.value : '';

            // 檢查是否為整新機
            if (!refurbished) {
                alert('請先選擇是否為整新機');
                return;
            }

            const isRefurbished = refurbished.value === 'yes';

            // 如果是整新機，不需要選擇機型
            if (isRefurbished) {
                // 整新機的估價範圍（通常比非整新機高 20-30%）
                const minPrice = 8000;
                const maxPrice = 25000;
                const avgPrice = Math.round((minPrice + maxPrice) / 2);
                
                priceValue.textContent = `NT$ ${minPrice.toLocaleString()} - ${maxPrice.toLocaleString()}`;
                priceNote.innerHTML = `
                    <p>💡 整新機預估價格範圍</p>
                    <p>實際價格將依機型、儲存空間、外觀狀況而定</p>
                    <p>建議前往門市進行專業檢測估價</p>
                `;
                priceEstimate.style.display = 'block';
                priceEstimate.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
                return;
            }

            // 非整新機需要選擇機型
            if (!phoneModel) {
                alert('請先選擇手機機型');
                if (phoneModelSelect) {
                    phoneModelSelect.focus();
                }
                return;
            }

            // 根據機型估算價格
            const phoneInfo = phonePriceMap[phoneModel];
            if (!phoneInfo) {
                alert('無法找到該機型的價格資訊，請聯絡客服');
                return;
            }

            // 計算估價（非整新機通常是原價的 40-60%）
            const basePrice = phoneInfo.base;
            const minPrice = Math.round(basePrice * 0.35); // 最低 35%
            const maxPrice = Math.round(basePrice * 0.55); // 最高 55%
            const avgPrice = Math.round((minPrice + maxPrice) / 2);

            // 顯示估價結果
            priceValue.textContent = `NT$ ${minPrice.toLocaleString()} - ${maxPrice.toLocaleString()}`;
            priceNote.innerHTML = `
                <p>💡 預估價格：${avgPrice.toLocaleString()} 元（平均值）</p>
                <p>實際價格將依以下因素調整：</p>
                <ul style="text-align: left; margin: 10px 0; padding-left: 20px;">
                    <li>外觀狀況（刮痕、損傷程度）</li>
                    <li>儲存空間大小</li>
                    <li>電池健康度</li>
                    <li>功能是否正常</li>
                </ul>
                <p style="margin-top: 10px; color: #ff6b35; font-weight: 600;">建議前往門市進行專業檢測，獲得準確估價！</p>
            `;
            priceEstimate.style.display = 'block';
            priceEstimate.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
        });
    }
});

