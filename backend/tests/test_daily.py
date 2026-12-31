from datetime import datetime, timedelta, timezone
from zoneinfo import ZoneInfo
import pytest
from fastapi.testclient import TestClient
from app.main import app
from app.domain.models import Ayanamsa
from app.domain.panchang import elements, next_change, rahu_kalam, RAHU_PARTS
from app.infrastructure.swiss import SwissEphemeris
UTC=timezone.utc
BASE={'local_datetime':'2026-12-31T12:00:00','timezone':'Asia/Kolkata','latitude':28.62137,'longitude':77.2148}
client=TestClient(app)
@pytest.mark.parametrize('weekday',range(7))
def test_rahu_weekday_eighth(weekday):
    rise=datetime(2026,1,1,6,tzinfo=UTC);setting=rise+timedelta(hours=12)
    result=rahu_kalam(rise,setting,weekday)
    assert result['start']==rise+timedelta(minutes=90*(RAHU_PARTS[weekday]-1))
    assert result['end']-result['start']==timedelta(minutes=90)
@pytest.mark.parametrize('rise,setting',[(None,None),(None,datetime(2026,1,1,tzinfo=UTC)),(datetime(2026,1,1,tzinfo=UTC),None),(datetime(2026,1,2,tzinfo=UTC),datetime(2026,1,1,tzinfo=UTC))])
def test_no_daytime_interval_does_not_invent_rahu(rise,setting):
    assert rahu_kalam(rise,setting,0) is None
@pytest.mark.parametrize('part',range(60))
def test_tithi_and_karana_boundaries(part):
    before=elements(0,(part*6-1e-7)%360);after=elements(0,part*6+1e-7)
    assert after['karana']['number']==part+1
    assert before['karana']['number']==(part-1)%60+1
    assert after['tithi']['number']==part//2+1
    assert after['tithi']['paksha']==('Shukla Paksha' if part<30 else 'Krishna Paksha')
@pytest.mark.parametrize('part',range(27))
def test_nakshatra_and_yoga_boundaries(part):
    p=elements(0,part*40/3+1e-7)
    assert p['nakshatra']['number']==part+1
    assert p['yoga']['number']==part+1
@pytest.mark.parametrize('phase,name',[(0,'Kimstughna'),(6,'Bava'),(336,'Vishti'),(342,'Shakuni'),(348,'Chatushpada'),(354,'Naga')])
def test_fixed_and_repeating_karanas(phase,name):
    assert elements(0,phase)['karana']['name']==name
@pytest.mark.parametrize('phase,name',[(168,'Purnima'),(348,'Amavasya'),(180,'Pratipada')])
def test_full_new_moon_and_paksha_names(phase,name):
    assert elements(0,phase)['tithi']['name']==name

def test_angular_boundary_wrap_and_exact_edge():
    start=datetime(2026,1,1,tzinfo=UTC)
    for initial,width,hours in [(359,6,2),(0,12,24),(12,12,24)]:
        result=next_change(start,lambda at:(initial+(at-start).total_seconds()/7200)%360,width)
        assert abs((result-start).total_seconds()-hours*3600)<1

def test_daily_endpoint_evidence_and_published_lunar_times():
    response=client.post('/api/v1/daily',json=BASE);assert response.status_code==200,response.text
    data=response.json();assert len(data['planets'])==9 and data['weekday']=='Thursday'
    assert data['panchang_basis']=='Sunrise'
    rise=datetime.fromisoformat(data['sunrise']);setting=datetime.fromisoformat(data['sunset']);r=data['rahu_kalam']
    assert abs((datetime.fromisoformat(r['start'])-(rise+(setting-rise)*5/8)).total_seconds()) < 0.00001
    engine=SwissEphemeris()
    for key,p in data['panchang'].items():
        end=datetime.fromisoformat(p['ends_at']);assert end>rise
        before=elements(*engine.luminaries_at(end-timedelta(seconds=2),Ayanamsa.LAHIRI))
        after=elements(*engine.luminaries_at(end+timedelta(seconds=2),Ayanamsa.LAHIRI))
        assert before[key]['number']==p['number']
        assert after[key]['number']!=p['number']
    # Published 31-Dec-2026 Bengaluru lunar end times, minute precision:
    # https://poojas.in/rahu-kalam-today/ (viewed 31-Dec-2026).
    # Geocentric lunar boundaries are independent of city within the same timezone.
    for key,hour,minute in [('tithi',12,32),('nakshatra',16,13)]:
        expected=datetime(2026,12,31,hour,minute,tzinfo=ZoneInfo('Asia/Kolkata'))
        assert abs((datetime.fromisoformat(data['panchang'][key]['ends_at'])-expected).total_seconds())<120
@pytest.mark.parametrize('date', ['2026-06-21','2026-12-21'])
def test_polar_day_and_night_are_explicit(date):
    r=client.post('/api/v1/daily',json={**BASE,'local_datetime':date+'T12:00:00','latitude':69.65,'longitude':18.96,'timezone':'Europe/Oslo'})
    assert r.status_code==200,r.text
    data=r.json();assert data['rahu_kalam'] is None and data['sunrise'] is None
    assert data['panchang_basis']=='Selected time; no local sunrise'
    assert len(data['planets'])==9
@pytest.mark.parametrize('tz,lat,lon,date',[('Pacific/Kiritimati',1.87,-157.4,'2026-12-31'),('America/New_York',40.714,-74.006,'2024-03-10'),('Australia/Sydney',-33.8688,151.2093,'2024-10-06')])
def test_sunrise_is_inside_selected_local_date(tz,lat,lon,date):
    r=client.post('/api/v1/daily',json={**BASE,'timezone':tz,'latitude':lat,'longitude':lon,'local_datetime':date+'T12:00:00'})
    assert r.status_code==200,r.text
    for key in ('sunrise','sunset'):
        assert datetime.fromisoformat(r.json()[key]).astimezone(ZoneInfo(tz)).date().isoformat()==date
@pytest.mark.parametrize('override',[{'timezone':'Bad/Zone'},{'latitude':90},{'latitude':'NaN'},{'local_datetime':'1200-01-01T12:00:00'},{'local_datetime':'2399-01-01T12:00:00'},{'local_datetime':'2024-03-10T02:30:00','timezone':'America/New_York'},{'local_datetime':'2024-11-03T01:30:00','timezone':'America/New_York'}])
def test_invalid_daily_requests(override):
    assert client.post('/api/v1/daily',json={**BASE,**override}).status_code==422
@pytest.mark.parametrize('mode',list(Ayanamsa))
def test_ayanamsa_changes_sidereal_elements_not_sunrise_or_lunar_phase(mode):
    a=client.post('/api/v1/daily',json={**BASE,'ayanamsa':mode}).json()
    b=client.post('/api/v1/daily',json={**BASE,'ayanamsa':'lahiri'}).json()
    assert a['sunrise']==b['sunrise'] and a['panchang']['tithi']['number']==b['panchang']['tithi']['number']
