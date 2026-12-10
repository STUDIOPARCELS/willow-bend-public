/* Sample data from the Willow Bend demonstration packet. */

window.HoaPreviewModel = class extends window.HoaPreviewBase {
  state = { screen: 'surveys', answers: { when: 0 }, sel: 0, view: 'cards' };

  rfps() {
    return [
      { category: 'ANNUAL LANDSCAPE', title: 'Annual Landscape Contract', years: '2027–2029', summary: 'Common-area mowing, willow-corridor pruning twice a year, irrigation start-up and winterization, playground and pool-deck beds, snow staking. Three-year term.', budget: '$24,000 – $29,000 / year', visit: 'Nov 18, 9:00 am', term: '3 years', closes: 'Dec 2', status: 'OPEN', bg: '#EFEFEE', scope: ['Mowing, edging and trimming of common turf and park strips', 'Willow-corridor pruning twice a year', 'Irrigation start-up, checks and winterization', 'Playground and pool-deck ornamental-grass beds', 'Snow staking of Association walks'] },
      { category: 'IRRIGATION', title: 'Controller Replacement', summary: 'Replace four legacy controllers serving the willow corridor and clubhouse beds with networked units and flow alerts.', budget: '$8,000 – $12,000', visit: 'By appointment', term: 'One-time', closes: 'Jan 15', status: 'OPEN', bg: '#F7F7F6', scope: ['Remove and recycle four existing controllers', 'Install networked controllers with flow sensing', 'Program zones and hand remote access to Westgate', 'Two hours of training for the landscape contractor'] },
      { category: 'POOL', title: 'Pool Plaster 2028', summary: 'Re-plaster the clubhouse pool. Bid window opens after the December reserve-study draft.', budget: 'Reserve line, 2028', visit: 'Not scheduled', term: 'One-time', closes: 'Pending study', status: 'PENDING SURVEY', bg: '#D8D8D6', scope: ['Drain and inspect the shell', 'Re-plaster to the 2016 specification', 'Tile repair at the waterline', 'Start-up and water chemistry for opening weekend'] },
      { category: 'COURTS AND PICKLEBALL', title: 'Playground Resurfacing', summary: 'Awarded to Valley Play on March 11, 2025. Surface, border and two replacement pieces. Selected supporting records accompany the owner update.', budget: '$41,200 awarded', visit: 'Closed', term: 'Completed 2025', closes: 'Awarded Mar 11, 2025', status: 'AWARDED', bg: '#3A3D41', dark: true, scope: ['Pour-in-place surface on the existing pad', 'Replace two worn pieces and the border', 'Owner decision summary and approved supporting records'] }
    ];
  }

  qDefs() {
    return [
      { id: 'when', q: 'When should the Board meet in 2027?', opts: ['Keep Tuesday, 6:00 pm', 'Tuesday, 7:00 pm', 'Saturday, 10:00 am', 'I cannot attend either'] },
      { id: 'length', q: 'How long should a regular board meeting run?', opts: ['Keep to 75 minutes', 'Allow up to two hours', 'No preference'] },
      { id: 'packet', q: 'When should the board packet be posted?', opts: ['Five days before', 'Three days before', 'The morning of the meeting'] },
      { id: 'zoom', q: 'Should owners be able to join by Zoom?', opts: ['Yes, every meeting', 'Annual meeting only', 'In person only'] }
    ];
  }

  tab(name) {
    const on = this.state.screen === name;
    return { bg: on ? '#1C1F24' : '#FFFFFF', fg: on ? '#FFFFFF' : '#5C5F63' };
  }

  renderVals() {
    const s = this.state.screen;
    const t = n => this.tab(n);
    const pickStyle = (on, dark) => dark ? ({
      border: on ? '#FFFFFF' : 'rgba(255,255,255,0.30)',
      tint: on ? '#FFFFFF' : 'rgba(255,255,255,0.07)',
      ring: on ? '#3A3D41' : '#C5C6C8',
      dot: on ? '#3A3D41' : 'transparent',
      fg: on ? '#1C1F24' : '#FFFFFF'
    }) : ({
      border: on ? '#3A3D41' : '#D8D8D6',
      tint: on ? '#EFEFEE' : '#FFFFFF',
      ring: on ? '#3A3D41' : '#A8AAAD',
      dot: on ? '#3A3D41' : 'transparent',
      fg: '#1C1F24'
    });
    const questions = this.qDefs().map((d, qi) => {
      const dark = false;
      return {
        n: qi + 1,
        q: d.q,
        cardBg: '#FFFFFF',
        cardBorder: '#D8D8D6',
        fg: '#1C1F24',
        numFg: '#5A6B42',
        options: d.opts.map((label, i) => Object.assign({
          label,
          pick: () => this.setState(st => ({ answers: Object.assign({}, st.answers, { [d.id]: i }) }))
        }, pickStyle(this.state.answers[d.id] === i, dark)))
      };
    });
    const duesOptions = ['Yes', 'No'].map((label, i) => {
      const on = this.state.answers.dues === i;
      return {
        label,
        border: on ? '#3A3D41' : '#D8D8D6',
        tint: on ? '#3A3D41' : '#FFFFFF',
        fg: on ? '#FFFFFF' : '#1C1F24',
        pick: () => this.setState(st => ({ answers: Object.assign({}, st.answers, { dues: i }) }))
      };
    });
    const answered = Object.keys(this.state.answers).length;
    const statusColors = { 'OPEN': ['#5A6B42', '#FFFFFF'], 'CLOSING SOON': ['#3A3D41', '#FFFFFF'], 'PENDING SURVEY': ['#FFFFFF', '#3A3D41'], 'AWARDED': ['#FFFFFF', '#3A3D41'] };
    const proposals = this.rfps().map((p, i) => {
      const on = this.state.sel === i;
      const sc = statusColors[p.status] || statusColors.OPEN;
      return Object.assign({}, p, {
        statusBg: p.dark ? 'rgba(255,255,255,0.16)' : sc[0], statusFg: p.dark ? '#FFFFFF' : sc[1],
        cardBg: p.bg, fg: p.dark ? '#FFFFFF' : '#1C1F24', sub: p.dark ? '#C5C6C8' : '#5C5F63',
        meta: p.dark ? '#A8AAAD' : '#5C5F63', rule: p.dark ? 'rgba(255,255,255,0.22)' : '#D8D8D6',
        link: p.dark ? '#FFFFFF' : '#3A3D41', cat: p.dark ? '#A8AAAD' : '#5A6B42',
        cta: p.dark ? 'View award →' : 'Read The RFP →',
        closesLine: p.status === 'AWARDED' ? p.closes : 'Closes ' + p.closes,
        rowBg: p.bg,
        rowBorder: p.dark ? '#3A3D41' : '#D8D8D6',
        rowRule: on ? '#1C1F24' : 'transparent',
        rowFg: p.dark ? '#FFFFFF' : '#1C1F24',
        rowSub: p.dark ? '#C5C6C8' : '#5C5F63',
        select: () => this.setState({ sel: i }),
        open: () => this.setState({ sel: i, screen: 'rfpDetail' })
      });
    });
    const cur = this.rfps()[this.state.sel] || this.rfps()[0];
    return {
      isSurveys: s === 'surveys', isFill: s === 'fill', isElections: s === 'elections',
      isRfpGrid: s === 'rfpGrid', isRfpList: s === 'rfpList', isRfpDetail: s === 'rfpDetail',
      bgSurveys: t('surveys').bg, fgSurveys: t('surveys').fg,
      bgFill: t('fill').bg, fgFill: t('fill').fg,
      bgRfpGrid: t('rfpGrid').bg, fgRfpGrid: t('rfpGrid').fg,
      bgRfpList: t('rfpList').bg, fgRfpList: t('rfpList').fg,
      bgRfpDetail: t('rfpDetail').bg, fgRfpDetail: t('rfpDetail').fg,
      bgElections: t('elections').bg, fgElections: t('elections').fg,
      goSurveys: () => this.setState({ screen: 'surveys' }),
      goFill: () => this.setState({ screen: 'fill' }),
      goRfpGrid: () => this.setState({ screen: 'rfpGrid' }),
      goRfpList: () => this.setState({ screen: 'rfpList' }),
      goRfpDetail: () => this.setState({ screen: 'rfpDetail' }),
      goElections: () => this.setState({ screen: 'elections' }),
      proposals,
      selCategory: cur.category, selTitle: cur.title, selSummary: cur.summary, selBudget: cur.budget,
      selVisit: cur.visit, selCloses: cur.closes, selTerm: cur.term, selScope: cur.scope, selYears: cur.years || '',
      questions, duesOptions, answered, answeredLabel: answered + ' of 5 answered',
      categories: ['Annual landscape', 'Irrigation', 'Pool', 'Courts / pickleball', 'Roads and asphalt', 'Signage'],
      goDetail: () => this.setState({ screen: 'rfpDetail' })
    };
  }
}
;
