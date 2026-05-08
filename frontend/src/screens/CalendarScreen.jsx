import React, { useEffect, useState } from 'react';
import usePredictionStore from '../stores/usePredictionStore';
import usePurchaseStore from '../stores/usePurchaseStore';
import useItemStore from '../stores/useItemStore';

const EVENT_ICONS = { purchased: '✅', recommended: '🛒', expected: '📌' };
const EVENT_LABELS = { purchased: '구매 완료', recommended: '구매 추천', expected: '구매 예정' };
const EVENT_COLORS = { purchased: '#3182f6', recommended: '#7c3aed', expected: '#8b95a1' };
const DAYS = ['일', '월', '화', '수', '목', '금', '토'];

export default function CalendarScreen() {
  const today = new Date();
  const [currentYear, setCurrentYear] = useState(today.getFullYear());
  const [currentMonth, setCurrentMonth] = useState(today.getMonth() + 1);
  const [selectedDate, setSelectedDate] = useState(today.getDate());
  const [showAddPurchase, setShowAddPurchase] = useState(false);
  const [selectedItemId, setSelectedItemId] = useState('');
  const { calendarEvents, fetchCalendarEvents } = usePredictionStore();
  const { recordPurchase } = usePurchaseStore();
  const { items, fetchItems } = useItemStore();

  useEffect(() => {
    fetchCalendarEvents(currentMonth, currentYear);
    fetchItems();
  }, [currentMonth, currentYear]);

  const goToPrevMonth = () => {
    if (currentMonth === 1) { setCurrentMonth(12); setCurrentYear(currentYear - 1); }
    else setCurrentMonth(currentMonth - 1);
    setSelectedDate(null);
  };

  const goToNextMonth = () => {
    if (currentMonth === 12) { setCurrentMonth(1); setCurrentYear(currentYear + 1); }
    else setCurrentMonth(currentMonth + 1);
    setSelectedDate(null);
  };

  const getDaysInMonth = () => new Date(currentYear, currentMonth, 0).getDate();
  const getFirstDayOfMonth = () => new Date(currentYear, currentMonth - 1, 1).getDay();

  const isToday = (day) => {
    return day === today.getDate() && currentMonth === today.getMonth() + 1 && currentYear === today.getFullYear();
  };

  const getEventsForDate = (day) => {
    return calendarEvents.filter((e) => {
      const d = new Date(e.date);
      return d.getDate() === day && d.getMonth() + 1 === currentMonth && d.getFullYear() === currentYear;
    });
  };

  const handleAddPurchase = async () => {
    if (!selectedItemId) { alert('품목을 선택해 주세요'); return; }
    const dateStr = `${currentYear}-${String(currentMonth).padStart(2, '0')}-${String(selectedDate).padStart(2, '0')}`;
    const result = await recordPurchase(selectedItemId, dateStr);
    if (result.success) {
      const item = items.find((i) => i.id === selectedItemId);
      alert(`${item?.name || '품목'} 구매 기록 완료!`);
      setShowAddPurchase(false);
      setSelectedItemId('');
      fetchCalendarEvents(currentMonth, currentYear);
    }
  };

  const renderCells = () => {
    const cells = [];
    const firstDay = getFirstDayOfMonth();
    const daysInMonth = getDaysInMonth();

    for (let i = 0; i < firstDay; i++) {
      cells.push(<div key={`e-${i}`} style={styles.cell} />);
    }

    for (let day = 1; day <= daysInMonth; day++) {
      const events = getEventsForDate(day);
      const isSelected = selectedDate === day;
      const isTodayCell = isToday(day);
      const hasEvents = events.length > 0;

      cells.push(
        <div
          key={day}
          style={{
            ...styles.cell,
            ...(isSelected ? styles.selectedCell : {}),
            ...(isTodayCell && !isSelected ? styles.todayCell : {}),
          }}
          onClick={() => { setSelectedDate(day); setShowAddPurchase(false); }}
          data-testid={`calendar-day-${day}`}
        >
          <span style={{
            ...styles.dayNum,
            ...(isSelected ? styles.selectedDayNum : {}),
            ...(isTodayCell ? styles.todayDayNum : {}),
          }}>
            {day}
          </span>
          {hasEvents && (
            <div style={styles.eventDots}>
              {events.slice(0, 3).map((e, i) => (
                <span key={i} style={{ ...styles.dot, backgroundColor: EVENT_COLORS[e.type] }} />
              ))}
            </div>
          )}
          {isTodayCell && <span style={styles.todayLabel}>오늘</span>}
        </div>
      );
    }
    return cells;
  };

  const selectedEvents = selectedDate ? getEventsForDate(selectedDate) : [];

  return (
    <div>
      <h2 style={styles.pageTitle}>캘린더</h2>

      <div style={styles.calendarCard}>
        <div style={styles.monthNav}>
          <button onClick={goToPrevMonth} style={styles.navBtn} data-testid="calendar-prev-month">←</button>
          <span style={styles.monthLabel}>{currentYear}년 {currentMonth}월</span>
          <button onClick={goToNextMonth} style={styles.navBtn} data-testid="calendar-next-month">→</button>
        </div>

        <div style={styles.weekHeader}>
          {DAYS.map((d, i) => (
            <div key={d} style={{ ...styles.weekDay, color: i === 0 ? '#e53935' : i === 6 ? '#3182f6' : '#8b95a1' }}>{d}</div>
          ))}
        </div>

        <div style={styles.grid}>{renderCells()}</div>

        <div style={styles.legend}>
          <span style={styles.legendItem}><span style={{ ...styles.legendDot, backgroundColor: '#3182f6' }} />구매 완료</span>
          <span style={styles.legendItem}><span style={{ ...styles.legendDot, backgroundColor: '#7c3aed' }} />구매 추천</span>
          <span style={styles.legendItem}><span style={{ ...styles.legendDot, backgroundColor: '#8b95a1' }} />구매 예정</span>
        </div>
      </div>

      {selectedDate && (
        <div style={styles.eventSection}>
          <div style={styles.eventHeader}>
            <div>
              <span style={styles.eventDateLabel}>{currentMonth}월 {selectedDate}일</span>
              {isToday(selectedDate) && <span style={styles.todayTag}>오늘</span>}
            </div>
            <button
              style={styles.addPurchaseBtn}
              onClick={() => setShowAddPurchase(true)}
              data-testid="calendar-add-purchase-btn"
            >
              + 구매 기록 추가
            </button>
          </div>

          {showAddPurchase && (
            <div style={styles.addForm}>
              <select
                style={styles.select}
                value={selectedItemId}
                onChange={(e) => setSelectedItemId(e.target.value)}
                data-testid="calendar-item-select"
              >
                <option value="">품목을 선택하세요</option>
                {items.map((item) => (
                  <option key={item.id} value={item.id}>{item.emoji} {item.name}</option>
                ))}
              </select>
              <div style={styles.addFormBtns}>
                <button style={styles.addFormCancel} onClick={() => setShowAddPurchase(false)}>취소</button>
                <button style={styles.addFormConfirm} onClick={handleAddPurchase}>등록하기</button>
              </div>
            </div>
          )}

          {selectedEvents.length === 0 && !showAddPurchase ? (
            <div style={styles.emptyEvent}>
              <span style={{ fontSize: '32px' }}>📭</span>
              <p style={styles.emptyEventText}>이 날의 기록이 없어요</p>
              <p style={styles.emptyEventSub}>위 버튼으로 구매 기록을 추가해 보세요</p>
            </div>
          ) : (
            <div style={styles.eventList}>
              {selectedEvents.map((e, i) => (
                <div key={i} style={styles.eventItem}>
                  <div style={{ ...styles.eventIcon, backgroundColor: EVENT_COLORS[e.type] + '18' }}>
                    <span style={{ fontSize: '20px' }}>{EVENT_ICONS[e.type]}</span>
                  </div>
                  <div style={styles.eventInfo}>
                    <span style={styles.eventName}>{e.emoji} {e.itemName}</span>
                    <span style={{ ...styles.eventType, color: EVENT_COLORS[e.type] }}>{EVENT_LABELS[e.type]}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

const styles = {
  pageTitle: { fontSize: '22px', fontWeight: '800', color: '#191f28', marginBottom: '20px', letterSpacing: '-0.5px' },

  calendarCard: { backgroundColor: '#fff', borderRadius: '20px', padding: '24px', marginBottom: '16px', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' },
  monthNav: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' },
  navBtn: { background: 'none', border: 'none', fontSize: '20px', color: '#191f28', cursor: 'pointer', padding: '8px 12px', borderRadius: '8px', fontWeight: '600' },
  monthLabel: { fontSize: '18px', fontWeight: '800', color: '#191f28', letterSpacing: '-0.3px' },

  weekHeader: { display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', marginBottom: '8px' },
  weekDay: { textAlign: 'center', fontSize: '13px', fontWeight: '700', padding: '8px 0' },

  grid: { display: 'grid', gridTemplateColumns: 'repeat(7, 1fr)', gap: '4px' },
  cell: { display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', cursor: 'pointer', borderRadius: '12px', padding: '8px 4px', minHeight: '64px', transition: 'background 0.15s' },
  selectedCell: { backgroundColor: '#191f28' },
  todayCell: { backgroundColor: '#e8f3ff' },
  dayNum: { fontSize: '15px', fontWeight: '600', color: '#191f28', marginBottom: '4px' },
  selectedDayNum: { color: '#fff', fontWeight: '800' },
  todayDayNum: { color: '#3182f6', fontWeight: '800' },
  todayLabel: { fontSize: '9px', color: '#3182f6', fontWeight: '700', marginTop: '1px' },
  eventDots: { display: 'flex', gap: '3px', marginTop: '2px' },
  dot: { width: '6px', height: '6px', borderRadius: '50%' },

  legend: { display: 'flex', gap: '16px', justifyContent: 'center', marginTop: '16px', paddingTop: '12px', borderTop: '1px solid #f2f4f6' },
  legendItem: { display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px', color: '#8b95a1', fontWeight: '500' },
  legendDot: { width: '8px', height: '8px', borderRadius: '50%' },

  eventSection: { backgroundColor: '#fff', borderRadius: '20px', padding: '24px', boxShadow: '0 1px 3px rgba(0,0,0,0.04)' },
  eventHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' },
  eventDateLabel: { fontSize: '17px', fontWeight: '800', color: '#191f28' },
  todayTag: { marginLeft: '8px', fontSize: '11px', fontWeight: '700', color: '#3182f6', backgroundColor: '#e8f3ff', borderRadius: '6px', padding: '2px 8px' },
  addPurchaseBtn: { padding: '8px 16px', backgroundColor: '#3182f6', color: '#fff', border: 'none', borderRadius: '10px', fontSize: '13px', fontWeight: '700', cursor: 'pointer' },

  addForm: { backgroundColor: '#f7f8fa', borderRadius: '14px', padding: '16px', marginBottom: '16px' },
  select: { width: '100%', padding: '14px 16px', border: 'none', borderRadius: '10px', fontSize: '15px', backgroundColor: '#fff', outline: 'none', marginBottom: '12px', color: '#191f28' },
  addFormBtns: { display: 'flex', gap: '8px' },
  addFormCancel: { flex: 1, padding: '12px', backgroundColor: '#fff', color: '#4e5968', border: 'none', borderRadius: '10px', fontSize: '14px', fontWeight: '600', cursor: 'pointer' },
  addFormConfirm: { flex: 1, padding: '12px', backgroundColor: '#3182f6', color: '#fff', border: 'none', borderRadius: '10px', fontSize: '14px', fontWeight: '700', cursor: 'pointer' },

  emptyEvent: { textAlign: 'center', padding: '32px 0' },
  emptyEventText: { fontSize: '15px', color: '#4e5968', fontWeight: '600', marginTop: '8px' },
  emptyEventSub: { fontSize: '13px', color: '#8b95a1', marginTop: '4px' },

  eventList: { display: 'flex', flexDirection: 'column', gap: '10px' },
  eventItem: { display: 'flex', alignItems: 'center', gap: '14px', padding: '14px 16px', backgroundColor: '#f7f8fa', borderRadius: '12px' },
  eventIcon: { width: '44px', height: '44px', borderRadius: '12px', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 },
  eventInfo: { display: 'flex', flexDirection: 'column', gap: '2px' },
  eventName: { fontSize: '15px', fontWeight: '700', color: '#191f28' },
  eventType: { fontSize: '12px', fontWeight: '600' },
};
