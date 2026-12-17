import React, { useEffect, useState } from 'react'
import { Linking } from 'react-native'
import { Ai, PRESETS, Provider, preset } from './ai'
import { Choice, PixelButton, PixelDialog, PixelField, Small } from '../ui/components'
import { Px } from '../ui/theme'

/*
 * Asks for an AI key right where an action needs one, then lets that action carry on.
 * The key is saved like one added in Profile → AI: encrypted in this browser, sent only to the provider.
 */

let show: ((done: (p: Provider | null) => void) => void) | null = null

/** The AI login to use: the active one if it has a key, otherwise asks for a key. Null if the person cancels. */
export async function needAi(): Promise<Provider | null> {
  const p = Ai.active()
  if (p && (await Ai.hasKey(p))) return p
  return new Promise((done) => (show ? show(done) : done(null)))
}

/** Mount once near the top of the app. */
export function KeyPromptHost() {
  const [done, setDone] = useState<((p: Provider | null) => void) | null>(null)
  useEffect(() => { show = (d) => setDone(() => d); return () => { show = null } }, [])
  if (!done) return null
  return <KeyDialog onDone={(p) => { setDone(null); done(p) }} />
}

const CHOICES = PRESETS.filter((p) => p.id !== 'custom').map((p) => p.id) // a custom server needs a URL: Profile → AI

function KeyDialog({ onDone }: { onDone: (p: Provider | null) => void }) {
  const active = Ai.active()
  const [presetId, setPresetId] = useState(active?.preset && active.preset !== 'custom' ? active.preset : 'gemini')
  const [key, setKey] = useState('')
  const [error, setError] = useState<string | null>(null)
  const pr = preset(presetId)
  async function save() {
    if (!key.trim()) return
    try {
      // An active login of this kind that lost its key gets the key back; otherwise a new login.
      const p = active?.preset === presetId ? active : Ai.newProvider(presetId, pr.name, pr.base, pr.model)
      await Ai.save(p, key)
      Ai.setActive(p.id)
      onDone(p)
    } catch (e: any) { setError(e?.message ?? 'Saving failed.') }
  }
  return (
    <PixelDialog title="AI key needed" onDismiss={() => onDone(null)}>
      <Small>This uses AI with your own key. Paste one to carry on. It stays encrypted in this browser and only goes to the provider you pick.</Small>
      <Choice options={CHOICES} selected={presetId} label={(id) => preset(id).name} onSelect={setPresetId} />
      <Small>{pr.note}</Small>
      <PixelField value={key} onChange={setKey} label={`${pr.name} API key`} secure autoFocus onSubmit={save} />
      <PixelButton text="Get a key" kind="secondary" onPress={() => Linking.openURL(pr.keyUrl)} />
      <PixelButton text="Save and continue" enabled={!!key.trim()} onPress={save} />
      <Small>Change or remove it later in Profile → AI.</Small>
      {error && <Small color={Px.red}>! {error}</Small>}
    </PixelDialog>
  )
}
