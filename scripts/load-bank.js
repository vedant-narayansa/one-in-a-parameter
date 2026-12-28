// The matching module holds a reference to the initially empty array.
const picker = document.querySelector('input[type=file]')
const message = document.getElementById('message')
const bankPath = 'src/data/prompts/ai-prompts.json'

function chooseBank(reason = '') {
  message.textContent = reason + 'Choose ' + bankPath + ' to play.'
  picker.hidden = false
}

async function loadBank(readBank) {
  let data
  try {
    data = await readBank()
    if (!Array.isArray(data) || data.length < 7 ||
        new Set(data.map(p => p.id)).size !== data.length ||
        !data.every(p => typeof p.id === 'string' && typeof p.prompt === 'string' &&
          Array.isArray(p.answers) && p.answers.every(a => typeof a.name === 'string' &&
            Array.isArray(a.aliases) && a.aliases.every(s => typeof s === 'string') &&
            mods['./matching'].tiers.includes(a.tier)))) {
      throw new Error('Invalid prompt bank')
    }
  } catch {
    picker.value = ''
    chooseBank('Could not load a valid question bank. ')
    return
  }
  mods['./matching'].bank.push(...data)
  mods['./game'].mount(document.body, false)
}

picker.onchange = () => {
  const file = picker.files[0]
  if (file) loadBank(async () => JSON.parse(await file.text()))
}
if (location.protocol === 'file:') {
  loadBank(() => JSON.parse(document.getElementById('offline-bank').textContent))
} else {
  loadBank(async () => {
    const response = await fetch(bankPath, { cache: 'no-store' })
    if (!response.ok) throw new Error('Bank unavailable')
    return response.json()
  })
}
