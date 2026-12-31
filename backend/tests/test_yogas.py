import pytest
from app.domain.yogas import yoga_checks
from app.domain.insights import chart_patterns
NAMES=('Sun','Moon','Mars','Mercury','Jupiter','Venus','Saturn','Rahu','Ketu')
def planets(**overrides):
    return [{'name':n,'longitude':overrides.get(n,i*30+5),'dignity':'neutral','sign':'unused'} for i,n in enumerate(NAMES)]
def checked(key,**kwargs):
    return next(y for y in yoga_checks(planets(**kwargs),0) if y['id']==key)
@pytest.mark.parametrize('relative',range(1,13))
def test_gaja_kesari_uses_moon_not_ascendant(relative):
    result=checked('gaja_kesari',Moon=95,Jupiter=(3+relative-1)*30+5)
    assert result['matched']==(relative in (1,4,7,10))
    assert result['jupiter_house_from_moon']==relative
    assert bool(result['benefit'])==result['matched']
@pytest.mark.parametrize('sun,mercury,expected',[(29.999,30.001,False),(1,29,True),(359,361,False),(-1,359,True)])
def test_budha_aditya_is_same_sign_not_just_proximity(sun,mercury,expected):
    assert checked('budha_aditya',Sun=sun,Mercury=mercury)['matched']==expected
@pytest.mark.parametrize('key,planet,allowed',[
 ('ruchaka','Mars',{0,7,9}),('bhadra','Mercury',{2,5}),('hamsa','Jupiter',{3,8,11}),
 ('malavya','Venus',{1,6,11}),('shasha','Saturn',{6,9,10})])
@pytest.mark.parametrize('sign',range(12))
@pytest.mark.parametrize('house',range(1,13))
def test_mahapurusha_requires_both_sign_dignity_and_lagna_kendra(key,planet,allowed,sign,house):
    asc=((sign-house+1)%12)*30+1
    result=next(y for y in yoga_checks(planets(**{planet:sign*30+5}),asc) if y['id']==key)
    assert result['matched']==(sign in allowed and house in (1,4,7,10))
    assert result['placements'][0]['house']==house
    assert result['conditions'][0]['matched']==(sign in allowed)
    assert result['conditions'][1]['matched']==(house in (1,4,7,10))
    assert bool(result['benefit'])==result['matched']
def test_yoga_catalog_evidence_and_legacy_consistency():
    ps=planets();result=chart_patterns(ps,0)
    assert len(result['yogas'])==7
    assert result['yogas'][0]['matched']==(result['supportive_pattern']['status']=='Basic pattern detected')
    for y in result['yogas']:
        assert y['matched']==all(c['matched'] for c in y['conditions'])
        assert y['placements'] and y['source'].startswith('https://')
        assert 'not assessed' in y['limitation']
        assert all(0<=p['degrees']<30 and 1<=p['house']<=12 for p in y['placements'])
