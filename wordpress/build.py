"""Writes each page as WordPress block markup (paste into the Code editor) and one preview.html."""
import html, pathlib
APP = 'https://lrosselli28.github.io/understory/'
H = lambda t, n=2: f'<!-- wp:heading {{"level":{n}}} -->\n<h{n} class="wp-block-heading">{t}</h{n}>\n<!-- /wp:heading -->'
P = lambda t: f'<!-- wp:paragraph -->\n<p>{t}</p>\n<!-- /wp:paragraph -->'
L = lambda *i: '<!-- wp:list -->\n<ul class="wp-block-list">' + ''.join(f'<!-- wp:list-item -->\n<li>{x}</li>\n<!-- /wp:list-item -->' for x in i) + '</ul>\n<!-- /wp:list -->'
B = lambda t, u: f'<!-- wp:buttons -->\n<div class="wp-block-buttons"><!-- wp:button -->\n<div class="wp-block-button"><a class="wp-block-button__link wp-element-button" href="{u}">{t}</a></div>\n<!-- /wp:button --></div>\n<!-- /wp:buttons -->'
Q = lambda q, a: f'<!-- wp:details -->\n<details class="wp-block-details"><summary>{q}</summary>{P(a)}</details>\n<!-- /wp:details -->'
def F(subject, button, *fields):
    """A WordPress.com (Jetpack) form. Each field: (kind, label, required)."""
    body = ''.join(f'<!-- wp:jetpack/field-{k} {{"required":{str(q).lower()}}} -->\n<div><!-- wp:jetpack/label {{"label":"{t}"}} /-->\n\n<!-- wp:jetpack/input {{"type":"{"textarea" if k == "textarea" else "email" if k == "email" else "text"}"}} /--></div>\n<!-- /wp:jetpack/field-{k} -->\n\n' for k, t, q in fields)
    return f'<!-- wp:jetpack/contact-form {{"subject":"{subject}"}} -->\n<div class="wp-block-jetpack-contact-form">{body}<!-- wp:jetpack/button {{"element":"button","text":"{button}"}} /--></div>\n<!-- /wp:jetpack/contact-form -->'
PAGES = {
 'home': ('Understory', [
  H('Help finding activities that fit you', 1),
  P('Understory is a free website that helps Long Island high school students choose extracurriculars, plan their time and find people to learn from. It starts with what a student enjoys and what their school already offers.'),
  B('Open Understory', APP),
  H('What students can do with it'),
  L('Answer a few questions and get a pathway that explains every step', 'See which clubs to join, improve or start at their own school', 'Find programs, competitions, companies and local businesses on a map', 'Draft a short, respectful email to someone whose work interests them', 'Keep a planner, course plan, college list and résumé in one place'),
  H('No account needed'),
  P('Students can use every page as a guest. If they choose to save, their plan stays in the browser on their own device.'),
  H('Are you a counselor or teacher?'),
  P('We’re looking for schools to try Understory with a few students and tell us what to fix.'),
  B('Read about testing it', '/for-schools/'),
  P('Understory offers guidance. No activity or plan guarantees admission to any college.')]),
 'for-schools': ('For schools', [
  P('Understory is free for schools and students. It’s new, and we’d like educators to test it before it’s shared widely.'),
  H('What we’re asking'),
  L('Spend 10 minutes trying it yourself', 'If it looks useful, invite a few students in grades 8 to 12 to try it', 'Tell us what was wrong, confusing or missing'),
  B('Try Understory', APP),
  H('A 30-minute session'),
  L('<strong>First 10 minutes:</strong> students answer the opening questions. They can skip any of them.', '<strong>Next 10 minutes:</strong> they read their pathway and mark one step they’d really do.', '<strong>Last 10 minutes:</strong> they check one opportunity on its official page and share one thing they’d change.'),
  H('What to know before you start'),
  L('Most opportunity dates haven’t been confirmed for this year. Those listings say so, and students should check the official page.', 'Companies and organizations are places a student could contact. They haven’t advertised openings or partnered with us.', 'The content is strongest for Long Island. Coverage of New York City is limited.', 'The built-in advisor is an automated guide. It doesn’t replace a counselor.'),
  H('Questions schools ask'),
  Q('What does it cost?', 'Nothing. There are no ads and no paid version.'),
  Q('Do students need an account or email?', 'No. Every page works without one.'),
  Q('Do you collect student records?', 'No. We don’t ask schools for student data, and answers aren’t sent to us. The <a href="/privacy/">privacy page</a> has the details.'),
  Q('Is it approved by our district or the state?', 'No, and we don’t claim to be. Please follow your district’s process for new websites before using it in class.'),
  Q('Does it work for middle school?', 'It’s written for grades 8 to 12 today. A version for younger students is planned.'),
  H('Send feedback'),
  P('Please don’t include students’ names. Add your email only if you’d like a reply.'),
  F('Understory feedback from a school', 'Send feedback', ('name', 'Your name', True), ('text', 'School', True), ('text', 'Your role', False), ('email', 'Email (optional)', False), ('textarea', 'What worked?', False), ('textarea', 'What was wrong, confusing or missing?', True))]),
 'students-and-families': ('For students and families', [
  P('You don’t need a plan, a passion or a perfect résumé to start. You need about five minutes.'),
  H('How it works'),
  L('<strong>Tell it about you.</strong> What you enjoy, how much time you have, and what makes you nervous.', '<strong>Get a pathway.</strong> Each step says why it’s there and how to begin.', '<strong>Do one thing.</strong> Mark it done and your tree grows.'),
  B('Start now', APP),
  H('For parents and guardians'),
  L('Understory suggests that students contact organizations and local businesses. Please talk about who they’re writing to and go along to first meetings.', 'Check the cost, dates and eligibility of any program on its official page.', 'More activities aren’t better. The planner is built around the hours a student really has.'),
  H('If things feel heavy'),
  P('Understory isn’t a crisis service. In the U.S. you can call or text <strong>988</strong> at any time, or 911 in an emergency. A counselor or another adult you trust can help too.')]),
 'privacy': ('Privacy', [
  P('This page describes how Understory works today. We’ll update it before anything changes.'),
  H('What stays on the student’s device'),
  P('Answers, plans and saved items are kept in the student’s own browser. Guests’ answers disappear when they close the tab. Students who choose “Save on this device” can erase everything from the About page.'),
  H('What we receive'),
  L('We don’t receive students’ answers, names or plans.', 'We don’t sell data or show ads.', 'We don’t ask schools for student information.'),
  H('Other services involved'),
  L('The Understory app is hosted on GitHub Pages, which may log visitors’ IP addresses for security.', 'This website runs on WordPress.com, which has its own privacy policy and cookies.', 'Links to Google Maps and to outside programs open those sites, and their policies apply.'),
  H('Messages you send us'),
  P('If you use a form on this website, we receive what you type and use it only to reply and improve Understory. Please don’t include students’ names.'),
  H('Younger students'),
  P('Understory isn’t designed for children under 13.'),
  P('Questions? Use the form on the <a href="/about/">About and contact page</a>.')]),
 'about': ('About and contact', [
  P('Understory is named for the layer of a forest where young trees grow.'),
  H('Why it exists'),
  P('[In your own words, two or three sentences: who you are, your connection to Long Island, and why you made this.]'),
  H('What we promise'),
  L('We don’t invent opportunities, contacts or statistics.', 'We say when something hasn’t been confirmed.', 'We never promise admission to a college.'),
  H('Found a mistake?'),
  P('Tell us which page and what’s wrong, and we’ll fix it or take it down.'),
  H('Contact'),
  P('Please don’t include students’ names. We need your email only to reply.'),
  F('Understory message', 'Send message', ('name', 'Your name', True), ('email', 'Email', True), ('textarea', 'Message', True))])}
here = pathlib.Path(__file__).parent; nav = ''.join(f'<a href="#{k}">{t}</a>' for k, (t, _) in PAGES.items()); out = []
for k, (t, b) in PAGES.items():
    (here / f'{k}.html').write_text('\n\n'.join(b) + '\n')
    out.append(f'<article id="{k}">' + ('' if k == 'home' else f'<h1>{html.escape(t)}</h1>') + '\n'.join(b) + '</article>')
(here / 'preview.html').write_text('<!doctype html><html lang="en"><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Understory WordPress pages</title><style>body{margin:0;font:18px/1.6 system-ui;color:#10241c}nav{position:sticky;top:0;background:#103d31;padding:8px 20px;display:flex;flex-wrap:wrap;gap:0 22px}nav a{color:#fff;padding:8px 0}article{max-width:720px;margin:auto;padding:56px 20px;border-bottom:1px solid #cdd9d3}h1{font-size:2.4rem;line-height:1.15}h2{margin-top:1.8em}.wp-block-button__link{display:inline-block;background:#103d31;color:#fff;padding:12px 22px;border-radius:10px;text-decoration:none;margin:8px 0}details{border-top:1px solid #cdd9d3;padding:12px 0}summary{font-weight:600;cursor:pointer}</style><nav>' + nav + '</nav>' + ''.join(out) + '</html>')
