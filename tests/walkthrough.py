"""Walks through the whole site like a visitor on a small phone: every role, both journeys and the editor."""
from playwright.sync_api import sync_playwright
import sys
U=sys.argv[1] if len(sys.argv)>1 else 'http://localhost:8123/index.html';W=int(sys.argv[2]) if len(sys.argv)>2 else 360;n=0;bad=[]
with sync_playwright() as p:
    b=p.chromium.launch();g=b.new_page(viewport={'width':W,'height':740},has_touch=True,is_mobile=True);er=[];g.on('pageerror',lambda e:er.append(str(e)));g.on('console',lambda m:m.type=='error' and er.append(m.text));g.set_default_timeout(5000)
    def s(l):
        global n;n+=1;g.wait_for_timeout(300);assert not g.evaluate('document.documentElement.scrollWidth>innerWidth'),l+' scrolls sideways'
    def role(v): 
        g.wait_for_timeout(600)
        if g.locator('.role').count() and g.locator('.role').first.is_visible(): g.locator('.role').first.click()
        g.wait_for_selector('.door');g.locator(f'.door[data-v={v}]').click();g.wait_for_timeout(300)
    def step(k,f):
        try:f();print('STEP',k,'done',flush=True)
        except Exception as e:print('STEP',k,'FAILED',str(e)[:300],flush=True);bad.append(k)
    def s1():
        g.goto(U);g.wait_for_selector('.door');s('home');assert g.evaluate("(()=>{const l=document.querySelector('.logo').getBoundingClientRect(),x=[...document.querySelectorAll('#top button,#top .btn')].filter(e=>e.offsetWidth&&/prototype/.test(e.innerText))[0].getBoundingClientRect();return x.left-l.right})()")>=8,'site name touches the button'
        role('teacher');s('teacher');role('leader');s('leader');role('student');s('student')
        assert g.locator('input:not([type=radio])').count()==0
    def s2():
        role('teacher');g.click('text=Record an equity check');g.click('text=Show me the gaps');s('blank_error');g.click('text=Fill in an example');g.click('text=Show me the gaps');s('results')
    def s3():
        g.click('text=See all sample gaps');s('gaps');g.click('a[href="#gap-access-g4-6-equipment"], a[href*="g4-6-equipment"]');s('gap');g.click('a.btn[href^="#act-"]');s('choose');g.locator('.act').first.click();g.click('text=Start this action');s('started');g.click('text=Skip ahead');s('later')
    def s4(): role('student');g.locator('.act').first.click();g.click('text=Send my answer');g.wait_for_selector('.picks');s('vote');g.locator('.picks .card').nth(2).click();g.click('text=Send my vote');s('thanks');g.click('text=Finish')
    def s5(): role('teacher');g.locator('a[href="#voice"]').last.click();s('voice');g.click('a[href="#theme-judgement"]');s('theme');g.click('a.btn[href^="#act-"]');g.locator('.act').first.click();g.click('text=Start this action');s('response')
    def s6(): role('leader');s('leader_cards')
    def s7():
        role('admin');s('editor');g.locator('.rows a').first.click();g.wait_for_timeout(300);s('edit');g.fill('[name=minutes]','25');g.locator('form button').first.click();s('saved');g.click('text=See it as a teacher');s('as_teacher');assert '25' in g.inner_text('#view')
        role('admin');g.click('a[href="#edit-module-new"]');g.wait_for_timeout(300);s('newlesson');[g.fill(f'[name={k}]',v) for k,v in dict(title='Rest and Water',minutes='10',teacherIntro='Our bodies need rest and water.',classActivity='Take a slow walk, then drink water.',reflectionQuestion='When do you rest?').items()];g.locator('[name=gradeBands]').first.check();g.locator('form button').first.click();s('lesson_saved');role('teacher');g.locator('a[href="#wellbeing"]').last.click();g.wait_for_selector('text=Rest and Water');assert 'Rest and Water' in g.inner_text('#view');s('lessons')
    for i,f in enumerate((s1,s2,s3,s4,s5,s6,s7),1): step(i,f)
    assert not bad and not er,(bad,er)
print('PASS  7 of 7 steps finished in every role, with no browser errors and no sideways scrolling')
