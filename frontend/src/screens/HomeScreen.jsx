import React, { useEffect, useState } from 'react';
import usePredictionStore from '../stores/usePredictionStore';
import usePurchaseStore from '../stores/usePurchaseStore';
import useItemStore from '../stores/useItemStore';
import apiClient from '../services/apiClient';
import useThemeStore from '../stores/useThemeStore';
import PremiumModal from '../components/PremiumModal';

const STOCK_LEVELS = [
  { max: 30, label: '충분', color: '#3182f6', bg: '#e8f3ff' },
  { max: 60, label: '여유', color: '#00b894', bg: '#e6fcf5' },
  { max: 85, label: '부족', color: '#7c3aed', bg: '#f3f0ff' },
  { max: Infinity, label: '고갈', color: '#e53935', bg: '#fff0f0' },
];

function getStockLevel(riskPercentage) {
  return STOCK_LEVELS.find((l) => riskPercentage <= l.max);
}

function formatDate(dateStr) {
  if (!dateStr) return '-';
  const d = new Date(dateStr);
  return `${d.getMonth() + 1}/${d.getDate()}`;
}

const URGENT_MESSAGES = {
  '생수': '목이 마를지도 몰라요.. 💦',
  '휴지': '화장실 갈 때 당황할 수 있어요 🫣',
  '강아지 사료': '강아지가 굶을 판이에요.. 🐶',
  '강아지 패드': '바닥이 위험해지고 있어요 🐾',
  '샴푸': '머리 감을 때 허공을 짜게 될지도.. 🧴',
  '영양제': '건강은 미리미리 챙겨야죠 💪',
  '쌀': '밥솥이 텅 비기 전에요 🍚',
  '세제': '빨래가 산더미처럼 쌓이기 전에 🫧',
  '치약': '양치할 때 짜도 안 나오면 슬퍼요 😢',
  '화장품': '피부가 SOS를 보내고 있어요 ✨',
};

function getUrgentMessage(itemName) {
  if (URGENT_MESSAGES[itemName]) return URGENT_MESSAGES[itemName];
  return '곧 필요할 거예요, 미리 챙겨두세요 ✨';
}

function getAiPrediction(item) {
  if (!item.averageCycle) return null;
  const remaining = item.expectedShortageDate
    ? Math.ceil((new Date(item.expectedShortageDate) - new Date()) / (1000 * 60 * 60 * 24))
    : null;

  if (remaining !== null && remaining <= 0) return { icon: '🔴', text: '소진 시점이 지났어요. 지금 바로 구매하세요!' };
  if (remaining !== null && remaining <= 3) return { icon: '🟠', text: `${remaining}일 뒤 소진 예상. 이번에 미리 사두면 안심!` };
  if (remaining !== null && remaining <= 7) return { icon: '🟡', text: `약 ${remaining}일 후 필요해요. 할인 있을 때 쟁여두세요.` };
  if (item.riskPercentage > 50) return { icon: '🟣', text: `평균 ${item.averageCycle}일 주기로 구매 중. 슬슬 준비하세요.` };
  return { icon: '🟢', text: `평균 ${item.averageCycle}일 주기. 아직 여유 있어요 ☺️` };
}

const SHARED_NUMBERS_KEY = 'restock_shared_numbers';

function getSavedNumbers() {
  try {
    return JSON.parse(localStorage.getItem(SHARED_NUMBERS_KEY) || '[]');
  } catch { return []; }
}

const PROMO_DATA = {
  '생수': { discount: 25, label: '쿠팡 로켓배송 할인', until: '5/12까지' },
  '휴지': { discount: 30, label: '컬리 브랜드위크', until: '5/15까지' },
  '강아지 사료': { discount: 15, label: '네이버쇼핑 쿠폰', until: '5/10까지' },
  '샴푸': { discount: 40, label: '올리브영 세일', until: '5/20까지' },
};

const PRICE_DATA = {
  '생수 2L': 8900,
  '화장지 30롤': 18900,
  '쌀 10kg': 32000,
  '강아지 사료': 45000,
  '강아지 배변패드': 22000,
  '샴푸': 12900,
  '세탁세제': 15900,
  '치약': 5900,
  '비타민C': 19900,
  '스킨로션': 24900,
  '우유 1L': 3200,
  '계란 30구': 8900,
  '원두커피': 16900,
  '마스크팩': 9900,
};

export default function HomeScreen() {
  const { recommendations, fetchRecommendations, loading } = usePredictionStore();
  const { recordPurchase } = usePurchaseStore();
  const { addItem, deleteItem } = useItemStore();
  const dark = useThemeStore((s) => s.dark);
  const t = dark ? darkTheme : lightTheme;
  const [showModal, setShowModal] = useState(false);
  const [name, setName] = useState('');
  const [emoji, setEmoji] = useState('');
  const [purchaseUrl, setPurchaseUrl] = useState('');

  const [showPremiumModal, setShowPremiumModal] = useState(false);
  const [toast, setToast] = useState(null);
  const [showConfetti, setShowConfetti] = useState(false);
  const [historyModal, setHistoryModal] = useState(null);
  const [historyData, setHistoryData] = useState([]);
  const [filter, setFilter] = useState('all');
  const [shareModal, setShareModal] = useState(null);
  const [sharePhone, setSharePhone] = useState('');
  const [savedNumbers, setSavedNumbers] = useState(getSavedNumbers());
  const [costExpanded, setCostExpanded] = useState(false);
  const [alertExpanded, setAlertExpanded] = useState(false);

  useEffect(() => { fetchRecommendations(); }, []);

  const showToastNotification = () => {
    const urgent = recommendations.filter((r) => r.status === 'today' || r.status === 'this_week');
    if (urgent.length > 0) {
      const top = urgent[0];
      setToast({
        emoji: top.emoji,
        title: '구매가 필요해요!',
        message: `${top.itemName} — ${getUrgentMessage(top.itemName)}`,
        count: urgent.length,
      });
      setTimeout(() => setToast(null), 6000);
    } else {
      setToast({
        emoji: '✅',
        title: '모든 재고 충분!',
        message: '지금은 구매할 필요가 없어요',
        count: 0,
      });
      setTimeout(() => setToast(null), 4000);
    }
  };

  const handleAddItem = async (e) => {
    e.preventDefault();
    if (!name.trim()) { alert('품목명을 입력해 주세요'); return; }
    const result = await addItem(name.trim(), emoji || undefined, purchaseUrl || undefined);
    if (result.success) {
      setShowModal(false); setName(''); setEmoji(''); setPurchaseUrl('');
      fetchRecommendations();
    } else if (result.code === 'PREMIUM_REQUIRED') {
      setShowModal(false);
      setShowPremiumModal(true);
    } else { alert(result.error); }
  };

  const handlePurchase = async (itemId, itemName) => {
    const result = await recordPurchase(itemId);
    if (result.success) {
      setShowConfetti(true);
      setTimeout(() => setShowConfetti(false), 2500);
      setToast({
        emoji: '🎉',
        title: '구매 완료!',
        message: `${itemName} 구매가 기록되었어요`,
        count: 0,
      });
      setTimeout(() => setToast(null), 4000);
      fetchRecommendations();
    }
  };

  const openHistory = async (itemId, itemName, emoji) => {
    try {
      const { data } = await apiClient.get(`/purchases/${itemId}`);
      setHistoryData(data);
      setHistoryModal({ itemName, emoji });
    } catch (e) {
      setHistoryData([]);
      setHistoryModal({ itemName, emoji });
    }
  };

  const openShareModal = (itemName, emoji, prediction) => {
    setShareModal({ itemName, emoji, prediction });
    setSharePhone(savedNumbers.length > 0 ? savedNumbers[0] : '');
  };

  const handleSendShare = () => {
    if (!sharePhone || sharePhone.replace(/-/g, '').length < 10) {
      alert('올바른 전화번호를 입력해 주세요');
      return;
    }
    const cleanNumber = sharePhone.replace(/-/g, '');

    if (!savedNumbers.includes(cleanNumber)) {
      if (savedNumbers.length >= 1) {
        setShareModal(null);
        setShowPremiumModal(true);
        return;
      }
      const updated = [...savedNumbers, cleanNumber];
      localStorage.setItem(SHARED_NUMBERS_KEY, JSON.stringify(updated));
      setSavedNumbers(updated);
    }

    const message = `${shareModal.emoji} ${shareModal.itemName} 구매 부탁!\n${shareModal.prediction || '재고가 부족해요'}\n\n- 오늘의쓱에서 보냄`;
    const kakaoUrl = `https://sharer.kakao.com/talk/friends/picker/link?app_key=none&text=${encodeURIComponent(message)}`;

    window.open(`sms:${cleanNumber}?body=${encodeURIComponent(message)}`, '_blank');

    setToast({
      emoji: '📤',
      title: '공유 완료!',
      message: `${shareModal.itemName} 구매 요청을 전송했어요`,
      count: 0,
    });
    setTimeout(() => setToast(null), 4000);
    setShareModal(null);
  };

  const getRemainingDays = (item) => {
    if (!item.expectedShortageDate) return null;
    const today = new Date(); today.setHours(0, 0, 0, 0);
    const shortage = new Date(item.expectedShortageDate); shortage.setHours(0, 0, 0, 0);
    return Math.ceil((shortage - today) / (1000 * 60 * 60 * 24));
  };

  if (recommendations.length === 0 && !loading) {
    return (
      <div style={styles.emptyState}>
        <div style={styles.emptyIcon}>🛒</div>
        <h3 style={styles.emptyTitle}>아직 등록된 품목이 없어요</h3>
        <p style={styles.emptyDesc}>자주 구매하는 생필품을 추가해 보세요</p>
        <button style={styles.emptyBtn} onClick={() => setShowModal(true)}>품목 추가하기</button>
        {showModal && <AddItemModal name={name} setName={setName} emoji={emoji} setEmoji={setEmoji} purchaseUrl={purchaseUrl} setPurchaseUrl={setPurchaseUrl} onSubmit={handleAddItem} onClose={() => setShowModal(false)} />}
        {showPremiumModal && <PremiumModal onClose={() => setShowPremiumModal(false)} />}
      </div>
    );
  }

  const urgentItems = recommendations.filter((r) => r.status === 'today' || r.status === 'this_week');

  const safeCount = recommendations.filter((r) => r.riskPercentage <= 30).length;
  const totalCount = recommendations.length;

  return (
    <div>
      {showConfetti && <Confetti />}

      {historyModal && (
        <div style={styles.overlay} onClick={() => setHistoryModal(null)}>
          <div style={{ ...styles.historyModal, backgroundColor: t.modal }} onClick={(e) => e.stopPropagation()}>
            <div style={styles.historyHeader}>
              <span style={{ fontSize: '28px' }}>{historyModal.emoji}</span>
              <h3 style={styles.historyTitle}>{historyModal.itemName} 구매 이력</h3>
              <button style={styles.historyClose} onClick={() => setHistoryModal(null)}>✕</button>
            </div>
            {historyData.length === 0 ? (
              <p style={styles.historyEmpty}>아직 구매 기록이 없어요</p>
            ) : (
              <div style={styles.historyList}>
                {historyData.map((record, i) => {
                  const d = new Date(record.purchasedAt);
                  const dateStr = `${d.getFullYear()}.${String(d.getMonth()+1).padStart(2,'0')}.${String(d.getDate()).padStart(2,'0')}`;
                  const prev = historyData[i + 1];
                  const gap = prev ? Math.round((d - new Date(prev.purchasedAt)) / (1000*60*60*24)) : null;
                  return (
                    <div key={record.id} style={styles.historyItem}>
                      <div style={styles.historyDot} />
                      <div style={styles.historyInfo}>
                        <span style={styles.historyDate}>{dateStr}</span>
                        {gap && <span style={styles.historyGap}>+{gap}일 간격</span>}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}

      <div style={{ ...styles.insightCard, backgroundColor: t.insight }}>
        <div style={styles.insightRow}>
          <div style={styles.insightItem}>
            <span style={styles.insightEmoji}>📊</span>
            <div>
              <span style={{ ...styles.insightValue, color: t.text }}>{totalCount}개</span>
              <span style={{ ...styles.insightLabel, color: t.muted }}>관리 품목</span>
            </div>
          </div>
          <div style={styles.insightDivider} />
          <div style={styles.insightItem}>
            <span style={styles.insightEmoji}>✅</span>
            <div>
              <span style={{ ...styles.insightValue, color: t.text }}>{safeCount}개</span>
              <span style={{ ...styles.insightLabel, color: t.muted }}>재고 충분</span>
            </div>
          </div>
          <div style={styles.insightDivider} />
          <div style={styles.insightItem}>
            <span style={styles.insightEmoji}>🚨</span>
            <div>
              <span style={{ ...styles.insightValue, color: t.text }}>{urgentItems.length}개</span>
              <span style={{ ...styles.insightLabel, color: t.muted }}>구매 필요</span>
            </div>
          </div>
        </div>
      </div>

      {(() => {
        const needBuyItems = recommendations.filter((r) => r.riskPercentage > 60);
        const totalCost = needBuyItems.reduce((sum, r) => sum + (PRICE_DATA[r.itemName] || 0), 0);
        const discountedCost = needBuyItems.reduce((sum, r) => {
          const price = PRICE_DATA[r.itemName] || 0;
          const promo = PROMO_DATA[r.itemName];
          return sum + (promo ? Math.round(price * (1 - promo.discount / 100)) : price);
        }, 0);
        const saved = totalCost - discountedCost;

        return totalCost > 0 ? (
          <div style={{ ...styles.costCard, backgroundColor: t.card }}>
            <div style={styles.costHeader} onClick={() => setCostExpanded(!costExpanded)}>
              <span style={{ fontSize: '20px' }}>💰</span>
              <span style={{ ...styles.costTitle, color: t.text }}>이달 예상 구매 비용</span>
              <span style={{ ...styles.costAmount, color: t.text, marginLeft: 'auto' }}>₩{discountedCost.toLocaleString()}</span>
              <span style={styles.costToggle}>{costExpanded ? '▲' : '▼'}</span>
            </div>

            {costExpanded && (
              <>
                <div style={styles.costBody}>
                  {saved > 0 && (
                    <div style={styles.costSavedRow}>
                      <span style={styles.costOriginal}>₩{totalCost.toLocaleString()}</span>
                      <span style={styles.costSaved}>₩{saved.toLocaleString()} 절약</span>
                    </div>
                  )}
                  <span style={{ ...styles.costDesc, color: t.muted }}>{needBuyItems.length}개 품목 구매 필요</span>
                </div>
                <div style={styles.costItems}>
                  {needBuyItems.map((r) => {
                    const price = PRICE_DATA[r.itemName] || 0;
                    const promo = PROMO_DATA[r.itemName];
                    return (
                      <div key={r.itemId} style={{ ...styles.costItem, backgroundColor: t.stat }}>
                        <span>{r.emoji}</span>
                        <span style={{ flex: 1, fontSize: '13px', color: t.text }}>{r.itemName}</span>
                        <div style={{ textAlign: 'right' }}>
                          <span style={{ fontSize: '13px', fontWeight: '700', color: t.text }}>₩{(promo ? Math.round(price * (1 - promo.discount / 100)) : price).toLocaleString()}</span>
                          {promo && <span style={styles.costItemDiscount}>-{promo.discount}%</span>}
                        </div>
                      </div>
                    );
                  })}
                </div>
                <div style={styles.costTip}>
                  <span style={{ fontSize: '14px' }}>💡</span>
                  <span style={{ fontSize: '12px', color: t.textSec }}>지금 한번에 사면 배송비를 아낄 수 있어요</span>
                </div>
              </>
            )}
          </div>
        ) : null;
      })()}

      <button style={styles.testBtn} onClick={showToastNotification}>🔔 알림 테스트</button>

      {toast && (
        <div style={styles.toast} onClick={() => setToast(null)}>
          <div style={styles.toastIcon}>{toast.emoji}</div>
          <div style={styles.toastContent}>
            <strong style={styles.toastTitle}>🔔 {toast.title}</strong>
            <span style={styles.toastMessage}>{toast.message}</span>
            {toast.count > 1 && <span style={styles.toastCount}>외 {toast.count - 1}개 품목 부족</span>}
          </div>
          <span style={styles.toastClose}>✕</span>
        </div>
      )}

      {urgentItems.length > 0 && (
        <div style={styles.alertSection}>
          <div style={styles.alertHeader}>
            <div style={styles.alertIconBox}>🚨</div>
            <div style={styles.alertHeaderText}>
              <span style={styles.alertTitle}>지금 구매가 필요해요!</span>
              <span style={styles.alertSubtitle}>{urgentItems.length}개 품목이 곧 소진됩니다</span>
            </div>
          </div>
          <div style={styles.alertList}>
            {(alertExpanded ? urgentItems : urgentItems.slice(0, 2)).map((item) => {
              const remaining = getRemainingDays(item);
              const promo = PROMO_DATA[item.itemName];
              return (
                <div key={item.itemId} style={styles.alertCard}>
                  <div style={styles.alertCardLeft}>
                    <span style={styles.alertEmoji}>{item.emoji}</span>
                    <div style={styles.alertInfo}>
                      <strong style={styles.alertName}>{item.itemName}</strong>
                      <span style={styles.alertMessage}>{getUrgentMessage(item.itemName)}</span>
                      <div style={styles.alertMeta}>
                        <span style={styles.alertTimer}>
                          {remaining !== null && remaining <= 0 ? '🔥 이미 소진' : remaining !== null ? `⏳ ${remaining}일 남음` : '⚠️ 구매 필요'}
                        </span>
                        {item.daysSinceLastPurchase !== null && (
                          <span style={styles.alertDays}>구매 후 +{item.daysSinceLastPurchase}일</span>
                        )}
                      </div>
                      {promo && <span style={styles.alertPromo}>🏷️ {promo.discount}% 할인 중</span>}
                    </div>
                  </div>
                  <button style={styles.alertBtn} onClick={() => handlePurchase(item.itemId, item.itemName)}>
                    구매완료
                  </button>
                </div>
              );
            })}
            {urgentItems.length > 2 && (
              <button style={styles.alertExpandBtn} onClick={() => setAlertExpanded(!alertExpanded)}>
                {alertExpanded ? '접기 ▲' : `외 ${urgentItems.length - 2}개 더보기 ▼`}
              </button>
            )}
          </div>
        </div>
      )}

      <div style={styles.sectionHeader}>
        <h2 style={styles.sectionTitle}>내 품목</h2>
        <button style={styles.addBtnSmall} onClick={() => setShowModal(true)}>+ 추가</button>
      </div>

      <div style={styles.filterRow}>
        {[
          { key: 'all', label: '전체' },
          { key: 'critical', label: '🔴 고갈' },
          { key: 'caution', label: '🟣 부족' },
          { key: 'safe', label: '🟢 충분' },
        ].map((f) => (
          <button
            key={f.key}
            style={{ ...styles.filterBtn, backgroundColor: filter === f.key ? (dark ? '#e6edf3' : '#191f28') : t.filter, color: filter === f.key ? (dark ? '#0d1117' : '#fff') : t.textSec }}
            onClick={() => setFilter(f.key)}
          >
            {f.label}
          </button>
        ))}
      </div>

      {showModal && <AddItemModal name={name} setName={setName} emoji={emoji} setEmoji={setEmoji} purchaseUrl={purchaseUrl} setPurchaseUrl={setPurchaseUrl} onSubmit={handleAddItem} onClose={() => setShowModal(false)} />}
      {showPremiumModal && <PremiumModal onClose={() => setShowPremiumModal(false)} />}

      {shareModal && (
        <div style={styles.overlay} onClick={() => setShareModal(null)}>
          <div style={{ ...styles.shareModalBox, backgroundColor: t.modal }} onClick={(e) => e.stopPropagation()}>
            <h3 style={styles.shareTitle}>📤 구매 요청 보내기</h3>
            <div style={styles.sharePreview}>
              <span style={{ fontSize: '24px' }}>{shareModal.emoji}</span>
              <div>
                <strong>{shareModal.itemName}</strong>
                <div style={{ fontSize: '12px', color: t.muted }}>{shareModal.prediction || '재고가 부족해요'}</div>
              </div>
            </div>
            <div style={styles.sharePhoneSection}>
              <label style={{ ...styles.shareLabel, color: t.textSec }}>받는 사람 전화번호</label>
              <input
                style={styles.shareInput}
                type="tel"
                placeholder="010-0000-0000"
                value={sharePhone}
                onChange={(e) => setSharePhone(e.target.value)}
              />
              {savedNumbers.length > 0 && (
                <div style={styles.savedNumberRow}>
                  <span style={{ fontSize: '12px', color: t.muted }}>최근: </span>
                  {savedNumbers.map((num, i) => (
                    <button key={i} style={styles.savedNumberBtn} onClick={() => setSharePhone(num)}>{num}</button>
                  ))}
                </div>
              )}
              <span style={{ fontSize: '11px', color: t.muted, marginTop: '6px', display: 'block' }}>
                💡 무료 플랜: 1명에게만 공유 가능
              </span>
            </div>
            <div style={styles.shareBtns}>
              <button style={styles.shareCancelBtn} onClick={() => setShareModal(null)}>취소</button>
              <button style={styles.shareSendBtn} onClick={handleSendShare}>카카오톡 전송</button>
            </div>
          </div>
        </div>
      )}

      <div style={styles.cardList}>
        {recommendations.filter((item) => {
          if (filter === 'all') return true;
          if (filter === 'critical') return item.riskPercentage > 85;
          if (filter === 'caution') return item.riskPercentage > 60 && item.riskPercentage <= 85;
          if (filter === 'safe') return item.riskPercentage <= 60;
          return true;
        }).map((item) => {
          const stock = getStockLevel(item.riskPercentage);
          const remaining = getRemainingDays(item);
          const needBuy = item.riskPercentage > 60;
          const promo = PROMO_DATA[item.itemName];

          return (
            <div key={item.itemId} style={{ ...styles.card, backgroundColor: t.card }}>
              <div style={styles.cardTop}>
                <div style={styles.cardLeft} onClick={() => openHistory(item.itemId, item.itemName, item.emoji)}>
                  <span style={styles.cardEmoji}>{item.emoji}</span>
                  <div>
                    <div style={styles.cardName}>{item.itemName} <span style={styles.historyHint}>이력 보기 ›</span></div>
                    <div style={{ ...styles.badge, backgroundColor: stock.bg, color: stock.color }}>{stock.label}</div>
                  </div>
                </div>
                <button style={styles.deleteBtn} onClick={() => { if (window.confirm(`"${item.itemName}" 삭제?`)) deleteItem(item.itemId).then(() => fetchRecommendations()); }}>✕</button>
              </div>

              <div style={styles.statsGrid}>
                <div style={{ ...styles.statCard, backgroundColor: t.stat }}>
                  <div style={{ ...styles.statIcon, backgroundColor: '#e8f3ff' }}>🧾</div>
                  <div style={styles.statContent}>
                    <span style={styles.statLabel}>마지막 구매</span>
                    <span style={styles.statValue}>{formatDate(item.lastPurchaseDate)}</span>
                  </div>
                </div>
                <div style={{ ...styles.statCard, backgroundColor: t.stat }}>
                  <div style={{ ...styles.statIcon, backgroundColor: '#f3e8ff' }}>⏳</div>
                  <div style={styles.statContent}>
                    <span style={styles.statLabel}>경과</span>
                    <span style={styles.statValue}>{item.daysSinceLastPurchase !== null ? `${item.daysSinceLastPurchase}일` : '-'}</span>
                  </div>
                </div>
                <div style={{ ...styles.statCard, backgroundColor: t.stat }}>
                  <div style={{ ...styles.statIcon, backgroundColor: '#e6fcf5' }}>🔁</div>
                  <div style={styles.statContent}>
                    <span style={styles.statLabel}>평균 주기</span>
                    <span style={styles.statValue}>{item.averageCycle ? `${item.averageCycle}일` : '-'}</span>
                  </div>
                </div>
                <div style={{ ...styles.statCard, backgroundColor: t.stat }}>
                  <div style={{ ...styles.statIcon, backgroundColor: remaining !== null && remaining <= 3 ? '#fff0f0' : '#fff8e1' }}>{remaining !== null && remaining <= 3 ? '🔥' : '💨'}</div>
                  <div style={styles.statContent}>
                    <span style={styles.statLabel}>소진까지</span>
                    <span style={{ ...styles.statValue, color: remaining !== null && remaining <= 3 ? '#e53935' : '#191f28' }}>
                      {remaining !== null ? (remaining <= 0 ? '소진됨' : `${remaining}일`) : '-'}
                    </span>
                  </div>
                </div>
              </div>

              {(() => {
                const ai = getAiPrediction(item);
                return ai ? (
                  <div style={styles.aiPrediction}>
                    <span style={styles.aiIcon}>{ai.icon}</span>
                    <span style={{ ...styles.aiText, color: t.textSec }}>🤖 {ai.text}</span>
                  </div>
                ) : null;
              })()}

              <div style={styles.progressBg}>
                <div style={{ ...styles.progressBar, width: `${Math.min(item.riskPercentage, 100)}%`, backgroundColor: stock.color }} />
              </div>

              {promo && (
                <div style={styles.promoBanner}>
                  <div style={styles.promoLeft}>
                    <span style={styles.promoTag}>🏷️ {promo.discount}% 할인 중</span>
                    <span style={styles.promoLabel}>{promo.label}</span>
                  </div>
                  <span style={styles.promoUntil}>{promo.until}</span>
                </div>
              )}

              {needBuy && (
                <div style={styles.cardActions}>
                  <button style={{ ...styles.buyBtn, backgroundColor: stock.color }} onClick={() => handlePurchase(item.itemId, item.itemName)}>
                    {promo ? `${promo.discount}% 할인 구매하기` : '구매하기'}
                  </button>
                  <button style={styles.shareBtn} onClick={() => openShareModal(item.itemName, item.emoji, getAiPrediction(item)?.text)}>
                    📤 공유
                  </button>
                </div>
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}

function Confetti() {
  const particles = Array.from({ length: 30 }, (_, i) => ({
    id: i,
    left: Math.random() * 100,
    delay: Math.random() * 0.5,
    color: ['#3182f6', '#00b894', '#7c3aed', '#ffd54f', '#e53935', '#ff6b6b'][i % 6],
    size: Math.random() * 8 + 6,
  }));

  return (
    <div style={styles.confettiContainer}>
      {particles.map((p) => (
        <div
          key={p.id}
          style={{
            position: 'absolute',
            left: `${p.left}%`,
            top: '-10px',
            width: `${p.size}px`,
            height: `${p.size}px`,
            backgroundColor: p.color,
            borderRadius: p.id % 2 === 0 ? '50%' : '2px',
            animation: `confettiFall 2s ease-in forwards`,
            animationDelay: `${p.delay}s`,
            opacity: 0.9,
          }}
        />
      ))}
    </div>
  );
}

const EMOJI_PICKS = [
  { category: '생활', items: ['🧻', '🧴', '🫧', '🪥', '🧽', '🧹', '🪣', '🧺'] },
  { category: '식품', items: ['💧', '🍚', '🥛', '🥚', '🍞', '☕', '🧈', '🥜'] },
  { category: '건강', items: ['💊', '🍋', '🧖', '✨', '💄', '🧴', '🌿', '💪'] },
  { category: '반려동물', items: ['🐶', '🐾', '🐱', '🐟', '🦴', '🧸', '🪺', '🐕'] },
  { category: '기타', items: ['📦', '🛒', '🏠', '👕', '🧦', '🎒', '🔋', '💡'] },
];

function AddItemModal({ name, setName, emoji, setEmoji, purchaseUrl, setPurchaseUrl, onSubmit, onClose }) {
  const [showPicker, setShowPicker] = React.useState(false);

  return (
    <div style={styles.overlay} onClick={onClose}>
      <div style={styles.modal} data-modal onClick={(e) => e.stopPropagation()}>
        <h3 style={styles.modalTitle}>품목 추가</h3>
        <form onSubmit={onSubmit}>
          <input style={styles.modalInput} placeholder="품목명" value={name} onChange={(e) => setName(e.target.value)} maxLength={50} autoFocus />

          <div style={styles.emojiFieldRow}>
            <div style={styles.emojiPreview} onClick={() => setShowPicker(!showPicker)}>
              {emoji || '📦'}
            </div>
            <button type="button" style={styles.emojiPickerToggle} onClick={() => setShowPicker(!showPicker)}>
              {showPicker ? '닫기' : '이모지 선택'}
            </button>
          </div>

          {showPicker && (
            <div style={styles.emojiPicker}>
              {EMOJI_PICKS.map((group) => (
                <div key={group.category} style={styles.emojiGroup}>
                  <span style={styles.emojiGroupLabel}>{group.category}</span>
                  <div style={styles.emojiGrid}>
                    {group.items.map((em, i) => (
                      <button
                        key={i}
                        type="button"
                        style={{ ...styles.emojiItem, ...(emoji === em ? styles.emojiItemSelected : {}) }}
                        onClick={() => { setEmoji(em); setShowPicker(false); }}
                      >
                        {em}
                      </button>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          )}

          <input style={styles.modalInput} placeholder="구매 URL (선택)" value={purchaseUrl} onChange={(e) => setPurchaseUrl(e.target.value)} />
          <div style={styles.modalBtns}>
            <button type="button" style={styles.modalCancel} onClick={onClose}>취소</button>
            <button type="submit" style={styles.modalSubmit}>추가하기</button>
          </div>
        </form>
      </div>
    </div>
  );
}

const lightTheme = { card: '#fff', stat: '#f7f8fa', text: '#191f28', textSec: '#4e5968', muted: '#8b95a1', input: '#f2f4f6', filter: '#f2f4f6', insight: '#fff', modal: '#fff' };
const darkTheme = { card: '#1e2430', stat: '#252d3a', text: '#ffffff', textSec: '#c9d1d9', muted: '#a0aab5', input: '#2d3748', filter: '#2d3748', insight: '#1e2430', modal: '#1e2430' };

const styles = {
  confettiContainer: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, pointerEvents: 'none', zIndex: 10000, overflow: 'hidden' },

  costCard: { borderRadius: '16px', padding: '20px', marginBottom: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' },
  costHeader: { display: 'flex', alignItems: 'center', gap: '8px', cursor: 'pointer' },
  costTitle: { fontSize: '15px', fontWeight: '700' },
  costAmount: { fontSize: '18px', fontWeight: '800', letterSpacing: '-0.5px' },
  costToggle: { fontSize: '12px', color: '#8b95a1', marginLeft: '4px' },
  costBody: { marginTop: '14px', marginBottom: '14px' },
  costSavedRow: { display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' },
  costOriginal: { fontSize: '14px', color: '#8b95a1', textDecoration: 'line-through' },
  costSaved: { fontSize: '13px', color: '#00b894', fontWeight: '700' },
  costDesc: { fontSize: '12px', display: 'block' },
  costItems: { display: 'flex', flexDirection: 'column', gap: '6px', marginBottom: '12px' },
  costItem: { display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 12px', borderRadius: '10px' },
  costItemDiscount: { fontSize: '11px', color: '#e53935', fontWeight: '700', marginLeft: '4px' },
  costTip: { display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 14px', backgroundColor: '#e8f3ff', borderRadius: '10px' },

  insightCard: { backgroundColor: '#fff', borderRadius: '16px', padding: '20px', marginBottom: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' },
  insightRow: { display: 'flex', alignItems: 'center', justifyContent: 'space-around' },
  insightItem: { display: 'flex', alignItems: 'center', gap: '10px' },
  insightEmoji: { fontSize: '24px' },
  insightValue: { fontSize: '18px', fontWeight: '800', display: 'block' },
  insightLabel: { fontSize: '11px', display: 'block' },
  insightDivider: { width: '1px', height: '32px', backgroundColor: '#f2f4f6' },

  historyModal: { backgroundColor: '#fff', borderRadius: '20px', padding: '28px 24px', width: '90%', maxWidth: '400px', maxHeight: '70vh', overflow: 'auto' },
  historyHeader: { display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '20px' },
  historyTitle: { flex: 1, fontSize: '16px', fontWeight: '800', color: '#191f28' },
  historyClose: { background: 'none', border: 'none', fontSize: '18px', color: '#8b95a1', cursor: 'pointer' },
  historyEmpty: { textAlign: 'center', color: '#8b95a1', padding: '20px 0' },
  historyList: { display: 'flex', flexDirection: 'column', gap: '0' },
  historyItem: { display: 'flex', alignItems: 'center', gap: '14px', padding: '12px 0', borderLeft: '2px solid #e8f3ff', marginLeft: '8px', paddingLeft: '16px' },
  historyDot: { width: '10px', height: '10px', borderRadius: '50%', backgroundColor: '#3182f6', position: 'relative', left: '-22px', flexShrink: 0 },
  historyInfo: { display: 'flex', flexDirection: 'column', marginLeft: '-22px' },
  historyDate: { fontSize: '14px', fontWeight: '700', color: '#191f28' },
  historyGap: { fontSize: '12px', color: '#8b95a1' },

  testBtn: { position: 'fixed', bottom: '80px', left: '16px', padding: '10px 16px', backgroundColor: '#191f28', color: '#fff', border: 'none', borderRadius: '20px', fontSize: '13px', fontWeight: '700', cursor: 'pointer', zIndex: 99, boxShadow: '0 4px 12px rgba(0,0,0,0.15)' },

  toast: { position: 'fixed', top: '16px', left: '50%', transform: 'translateX(-50%)', width: '90%', maxWidth: '440px', backgroundColor: '#191f28', borderRadius: '16px', padding: '16px 20px', display: 'flex', alignItems: 'center', gap: '14px', zIndex: 9999, boxShadow: '0 8px 32px rgba(0,0,0,0.25)', animation: 'slideDown 0.3s ease' },
  toastIcon: { fontSize: '28px', flexShrink: 0 },
  toastContent: { flex: 1, display: 'flex', flexDirection: 'column', gap: '2px' },
  toastTitle: { fontSize: '14px', color: '#fff' },
  toastMessage: { fontSize: '13px', color: 'rgba(255,255,255,0.7)' },
  toastCount: { fontSize: '11px', color: '#ffd54f', fontWeight: '600', marginTop: '2px' },
  toastClose: { color: 'rgba(255,255,255,0.4)', fontSize: '16px', cursor: 'pointer', padding: '4px' },

  alertSection: { background: 'linear-gradient(135deg, #1a1a2e 0%, #16213e 100%)', borderRadius: '20px', padding: '24px', marginBottom: '20px', boxShadow: '0 8px 24px rgba(0,0,0,0.12)' },
  alertHeader: { display: 'flex', alignItems: 'center', gap: '14px', marginBottom: '18px' },
  alertIconBox: { width: '44px', height: '44px', borderRadius: '12px', backgroundColor: 'rgba(255,255,255,0.1)', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '22px' },
  alertHeaderText: { display: 'flex', flexDirection: 'column' },
  alertTitle: { fontSize: '17px', fontWeight: '800', color: '#fff', letterSpacing: '-0.3px' },
  alertSubtitle: { fontSize: '13px', color: 'rgba(255,255,255,0.6)', marginTop: '2px' },
  alertList: { display: 'flex', flexDirection: 'column', gap: '10px' },
  alertCard: { display: 'flex', alignItems: 'center', backgroundColor: 'rgba(255,255,255,0.08)', borderRadius: '14px', padding: '14px 16px', backdropFilter: 'blur(4px)' },
  alertCardLeft: { display: 'flex', alignItems: 'center', flex: 1, gap: '12px' },
  alertEmoji: { fontSize: '30px' },
  alertInfo: { display: 'flex', flexDirection: 'column', gap: '3px' },
  alertName: { fontSize: '15px', color: '#fff', fontWeight: '700' },
  alertMessage: { fontSize: '12px', color: 'rgba(255,255,255,0.75)', fontStyle: 'italic' },
  alertMeta: { display: 'flex', gap: '8px', alignItems: 'center' },
  alertTimer: { fontSize: '12px', color: '#ffd54f', fontWeight: '600' },
  alertDays: { fontSize: '11px', color: 'rgba(255,255,255,0.5)' },
  alertPromo: { fontSize: '11px', color: '#69f0ae', fontWeight: '600' },
  alertBtn: { padding: '10px 16px', backgroundColor: '#3182f6', color: '#fff', border: 'none', borderRadius: '10px', fontSize: '13px', fontWeight: '700', cursor: 'pointer', whiteSpace: 'nowrap' },
  alertExpandBtn: { width: '100%', padding: '10px', background: 'none', border: 'none', color: 'rgba(255,255,255,0.6)', fontSize: '13px', fontWeight: '600', cursor: 'pointer', marginTop: '4px' },

  sectionHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' },
  sectionTitle: { fontSize: '18px', fontWeight: '800', letterSpacing: '-0.5px' },
  addBtnSmall: { padding: '8px 16px', backgroundColor: '#3182f6', color: '#fff', border: 'none', borderRadius: '10px', fontSize: '13px', fontWeight: '700', cursor: 'pointer', boxShadow: '0 2px 8px rgba(49,130,246,0.3)' },

  filterRow: { display: 'flex', gap: '8px', marginBottom: '14px', overflowX: 'auto' },
  filterBtn: { padding: '8px 14px', backgroundColor: '#f2f4f6', color: '#4e5968', border: 'none', borderRadius: '20px', fontSize: '13px', fontWeight: '600', cursor: 'pointer', whiteSpace: 'nowrap' },
  filterBtnActive: { backgroundColor: '#191f28', color: '#fff' },

  cardList: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(380px, 1fr))', gap: '12px' },
  card: { backgroundColor: '#fff', borderRadius: '16px', padding: '20px', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' },
  cardTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '16px' },
  cardLeft: { display: 'flex', alignItems: 'center', gap: '12px', cursor: 'pointer' },
  cardEmoji: { fontSize: '32px' },
  cardName: { fontSize: '16px', fontWeight: '700', marginBottom: '4px' },
  historyHint: { fontSize: '11px', color: '#8b95a1', fontWeight: '500', marginLeft: '6px' },
  badge: { display: 'inline-block', padding: '2px 8px', borderRadius: '6px', fontSize: '12px', fontWeight: '700' },
  deleteBtn: { background: 'none', border: 'none', fontSize: '16px', color: '#d1d6db', cursor: 'pointer', padding: '4px' },

  statsGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '8px', marginBottom: '14px' },
  statCard: { display: 'flex', alignItems: 'center', gap: '10px', backgroundColor: '#f7f8fa', borderRadius: '10px', padding: '10px 12px' },
  statIcon: { width: '32px', height: '32px', borderRadius: '8px', backgroundColor: '#e8f3ff', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '16px', flexShrink: 0 },
  statContent: { display: 'flex', flexDirection: 'column' },
  statLabel: { fontSize: '11px', marginBottom: '1px', opacity: 0.6 },
  statValue: { fontSize: '14px', fontWeight: '700' },

  aiPrediction: { display: 'flex', alignItems: 'flex-start', gap: '8px', padding: '10px 14px', backgroundColor: '#f0f7ff', borderRadius: '10px', marginBottom: '12px' },
  aiIcon: { fontSize: '14px', flexShrink: 0, marginTop: '1px' },
  aiText: { fontSize: '13px', fontWeight: '500', lineHeight: '1.4' },
  cardActions: { display: 'flex', gap: '8px' },
  shareBtn: { padding: '13px 16px', backgroundColor: '#f2f4f6', color: '#4e5968', border: 'none', borderRadius: '12px', fontSize: '13px', fontWeight: '700', cursor: 'pointer', whiteSpace: 'nowrap' },

  shareModalBox: { borderRadius: '20px', padding: '28px 24px', width: '90%', maxWidth: '380px' },
  shareTitle: { fontSize: '18px', fontWeight: '800', marginBottom: '16px' },
  sharePreview: { display: 'flex', alignItems: 'center', gap: '12px', padding: '14px', backgroundColor: '#f7f8fa', borderRadius: '12px', marginBottom: '20px' },
  sharePhoneSection: { marginBottom: '20px' },
  shareLabel: { fontSize: '13px', fontWeight: '600', marginBottom: '8px', display: 'block' },
  shareInput: { width: '100%', padding: '14px 16px', border: 'none', borderRadius: '12px', fontSize: '16px', backgroundColor: '#f2f4f6', outline: 'none' },
  savedNumberRow: { display: 'flex', alignItems: 'center', gap: '6px', marginTop: '8px', flexWrap: 'wrap' },
  savedNumberBtn: { padding: '4px 10px', backgroundColor: '#e8f3ff', color: '#3182f6', border: 'none', borderRadius: '6px', fontSize: '12px', fontWeight: '600', cursor: 'pointer' },
  shareBtns: { display: 'flex', gap: '10px' },
  shareCancelBtn: { flex: 1, padding: '14px', backgroundColor: '#f2f4f6', color: '#4e5968', border: 'none', borderRadius: '12px', fontSize: '15px', fontWeight: '600', cursor: 'pointer' },
  shareSendBtn: { flex: 1, padding: '14px', backgroundColor: '#3182f6', color: '#fff', border: 'none', borderRadius: '12px', fontSize: '15px', fontWeight: '700', cursor: 'pointer' },

  progressBg: { height: '4px', backgroundColor: '#f2f4f6', borderRadius: '2px', marginBottom: '14px' },
  progressBar: { height: '4px', borderRadius: '2px', transition: 'width 0.4s ease' },

  promoBanner: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', backgroundColor: '#fff8e1', borderRadius: '10px', padding: '10px 14px', marginBottom: '12px', border: '1px solid #ffecb3' },
  promoLeft: { display: 'flex', flexDirection: 'column', gap: '2px' },
  promoTag: { fontSize: '13px', fontWeight: '700', color: '#e65100' },
  promoLabel: { fontSize: '11px', color: '#8b95a1' },
  promoUntil: { fontSize: '11px', color: '#8b95a1', fontWeight: '600' },

  buyBtn: { flex: 1, padding: '13px', color: '#fff', border: 'none', borderRadius: '12px', fontSize: '14px', fontWeight: '700', cursor: 'pointer' },

  emptyState: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', minHeight: '60vh' },
  emptyIcon: { fontSize: '56px', marginBottom: '16px' },
  emptyTitle: { fontSize: '18px', fontWeight: '700', color: '#191f28', marginBottom: '6px' },
  emptyDesc: { fontSize: '14px', color: '#8b95a1', marginBottom: '24px' },
  emptyBtn: { padding: '14px 28px', backgroundColor: '#3182f6', color: '#fff', border: 'none', borderRadius: '12px', fontSize: '15px', fontWeight: '700', cursor: 'pointer' },

  overlay: { position: 'fixed', top: 0, left: 0, right: 0, bottom: 0, backgroundColor: 'rgba(0,0,0,0.4)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000 },
  modal: { backgroundColor: '#fff', borderRadius: '20px', padding: '28px 24px', width: '90%', maxWidth: '380px' },
  modalTitle: { fontSize: '18px', fontWeight: '800', color: '#191f28', marginBottom: '20px' },
  modalInput: { width: '100%', padding: '14px 16px', border: 'none', borderRadius: '12px', fontSize: '15px', backgroundColor: '#f2f4f6', outline: 'none', marginBottom: '10px', color: '#191f28' },
  emojiFieldRow: { display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' },
  emojiPreview: { width: '48px', height: '48px', borderRadius: '12px', backgroundColor: '#f2f4f6', display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: '24px', cursor: 'pointer' },
  emojiPickerToggle: { padding: '10px 16px', backgroundColor: '#f2f4f6', color: '#4e5968', border: 'none', borderRadius: '10px', fontSize: '13px', fontWeight: '600', cursor: 'pointer' },
  emojiPicker: { backgroundColor: '#f7f8fa', borderRadius: '14px', padding: '14px', marginBottom: '10px', maxHeight: '200px', overflowY: 'auto' },
  emojiGroup: { marginBottom: '10px' },
  emojiGroupLabel: { fontSize: '11px', fontWeight: '700', color: '#8b95a1', marginBottom: '6px', display: 'block' },
  emojiGrid: { display: 'flex', flexWrap: 'wrap', gap: '6px' },
  emojiItem: { width: '36px', height: '36px', borderRadius: '8px', border: 'none', backgroundColor: '#fff', fontSize: '20px', display: 'flex', alignItems: 'center', justifyContent: 'center', cursor: 'pointer' },
  emojiItemSelected: { backgroundColor: '#e8f3ff', boxShadow: '0 0 0 2px #3182f6' },
  modalBtns: { display: 'flex', gap: '10px', marginTop: '14px' },
  modalCancel: { flex: 1, padding: '14px', backgroundColor: '#f2f4f6', color: '#4e5968', border: 'none', borderRadius: '12px', fontSize: '15px', fontWeight: '600', cursor: 'pointer' },
  modalSubmit: { flex: 1, padding: '14px', backgroundColor: '#3182f6', color: '#fff', border: 'none', borderRadius: '12px', fontSize: '15px', fontWeight: '700', cursor: 'pointer' },
};
