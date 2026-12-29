import { describe, expect, it } from 'vitest'
import { hashtagLine, shortTitle, titleFontSize } from '@/app/blog/[slug]/og'

describe('titleFontSize', () => {
  it('steps down as titles get longer', () => {
    expect(titleFontSize("Jamie's Writings")).toBe(136)
    expect(titleFontSize('A Sustainable Momentum')).toBe(116)
    expect(titleFontSize('Not all stories are happy endings')).toBe(100)
    expect(titleFontSize('x'.repeat(80))).toBe(84)
  })

  it('ignores surrounding whitespace', () => {
    expect(titleFontSize(`  ${'x'.repeat(16)}  `)).toBe(136)
  })
})

describe('shortTitle', () => {
  it('leaves titles that fit alone', () => {
    expect(shortTitle('  Not all stories are happy endings ')).toBe('Not all stories are happy endings')
  })

  it('cuts long titles at a word boundary with an ellipsis', () => {
    const long = 'What I learned building a cooking coach wearable at a hackathon in one weekend, and why it mostly failed'
    expect(shortTitle(long)).toBe('What I learned building a cooking coach wearable at a hackathon in…')
    expect(shortTitle('one two three, four', 15)).toBe('one two three…')
  })

  it('hard-cuts a single overlong word', () => {
    expect(shortTitle('x'.repeat(10), 4)).toBe('xxxx…')
  })
})

describe('hashtagLine', () => {
  it('prefixes up to three tags with #', () => {
    expect(hashtagLine(['mindset', 'wellness', 'life', 'movie'])).toBe('#mindset #wellness #life')
  })

  it('squashes spaces, drops blanks and an existing #', () => {
    expect(hashtagLine(['machine learning', ' ', '#swe'])).toBe('#machinelearning #swe')
  })

  it('is empty without tags', () => {
    expect(hashtagLine([])).toBe('')
  })
})
