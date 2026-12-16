function isNewLearner() {
  return !d.topics.length && !d.words.length && !d.records.length
}

function needsTopicHint() {
  return !d.onboarded && isNewLearner()
}

function newTopicAction() {
  const showHint = needsTopicHint()
  const description = showHint ? 'aria-describedby="topicHintText"' : ''
  const button = `<button type="button" class="inverse" data-do="create" aria-haspopup="dialog" ${description}>${I('plus')}新建专题</button>`
  if (!showHint) return button

  return `${button}
    <div class="topicHint">
      <span id="topicHintText">点这里，创建你的第一个专题</span>
      ${C('dismissTopicHint', 'close', '关闭新建专题提示')}
    </div>`
}

function dismissTopicHint() {
  if (!needsTopicHint()) return
  d.onboarded = true
  save()
  const button = $('.hero [aria-describedby="topicHintText"]')
  if (button) {
    button.removeAttribute('aria-describedby')
    $('.topicHint').remove()
    button.focus({preventScroll: true})
  }
}

handlers.dismissTopicHint = dismissTopicHint
document.addEventListener('keydown', event => {
  if (event.key === 'Escape' && !dialog.open && $('.topicHint')) dismissTopicHint()
})

go('today', '', true)
// 直接预览示例目录，选定场景后才会进入对应的本地示例账号。
if(location.hash==='#examples')exampleDialog()
