// TEMPORARY — delete after review.
import { useState } from 'react'
import { Heart, Inbox, Info } from 'lucide-react'
import { Chip } from '@/shared/ui/Chip'
import { Tag } from '@/shared/ui/Tag'
import { RankChip } from '@/shared/ui/RankChip'
import { Badge } from '@/shared/ui/Badge'
import { CounterBadge } from '@/shared/ui/CounterBadge'
import { Avatar } from '@/shared/ui/Avatar'
import { AvatarGroup } from '@/shared/ui/AvatarGroup'
import { Tabs } from '@/shared/ui/Tabs'
import { Toast } from '@/shared/ui/Toast'
import { Tooltip } from '@/shared/ui/Tooltip'
import { Modal } from '@/shared/ui/Modal'
import type { ModalVariant } from '@/shared/ui/Modal'
import { Skeleton, SkeletonGroup } from '@/shared/ui/Skeleton'
import { EmptyState } from '@/shared/ui/EmptyState'
import { SectionHeader } from '@/shared/ui/SectionHeader'
import { ProgressBar } from '@/shared/ui/ProgressBar'
import { Alert } from '@/shared/ui/Alert'
import { Button } from '@/shared/ui/Button'
import { Row, Section } from './Section'

const tagTones = ['neutral', 'nature', 'mint', 'food', 'beach', 'mountains', 'city', 'active', 'line', 'danger', 'ok', 'mono'] as const
const badgeTones = ['ok', 'idle', 'line', 'bad'] as const
const avatarSizes = [24, 32, 40, 56, 80, 112] as const
const toastKinds = ['ok', 'bad', 'info', 'undo'] as const
const modalVariants: ModalVariant[] = ['sheet', 'modal', 'drawer']
const people = ['Aigerim Nur', 'Dana Kim', 'Timur Bek', 'Sara Li', 'Max Ro', 'Ali Zh'].map((alt) => ({ alt }))
const tabItems = [
    { value: 'a', label: 'Routes' },
    { value: 'b', label: 'Saved' },
    { value: 'c', label: 'Friends' },
]

export function DisplaySections() {
    const [chip, setChip] = useState(true)
    const [tab, setTab] = useState('a')
    const [seg, setSeg] = useState('a')
    const [toast, setToast] = useState<(typeof toastKinds)[number] | null>(null)
    const [modal, setModal] = useState<ModalVariant | null>(null)

    return (
        <>
            <Section title="Chip / Tag / RankChip / Badge / CounterBadge">
                <Row label="Chip">
                    <Chip selected={chip} onClick={() => setChip(!chip)}>Selected toggle</Chip>
                    <Chip>Default</Chip>
                    <Chip disabled>Disabled</Chip>
                </Row>
                <Row label="Tag">
                    {tagTones.map((tone) => (
                        <Tag key={tone} tone={tone}>{tone}</Tag>
                    ))}
                    <Tag icon={Heart}>With icon</Tag>
                </Row>
                <Row label="RankChip">
                    {([1, 2, 3, 4, 5] as const).map((l) => (
                        <RankChip key={l} level={l} label={`Rank ${l}`} />
                    ))}
                </Row>
                <Row label="Badge">
                    {badgeTones.map((tone) => (
                        <Badge key={tone} tone={tone}>{tone}</Badge>
                    ))}
                    <Badge icon={Info}>With icon</Badge>
                </Row>
                <Row label="CounterBadge">
                    <CounterBadge count={3} />
                    <CounterBadge count={150} />
                    <CounterBadge count={7} tone="error" />
                    <CounterBadge dot />
                    <CounterBadge dot tone="error" />
                </Row>
            </Section>

            <Section title="Avatar / AvatarGroup">
                <Row label="Sizes">
                    {avatarSizes.map((s) => (
                        <Avatar key={s} size={s} alt="Aigerim Nur" />
                    ))}
                </Row>
                <Row label="Status">
                    <Avatar size={56} alt="Dana Kim" status="online" />
                    <Avatar size={56} alt="Timur Bek" status="offline" />
                </Row>
                <Row label="AvatarGroup">
                    <AvatarGroup avatars={people} />
                    <AvatarGroup avatars={people} dense max={3} />
                </Row>
            </Section>

            <Section title="Tabs">
                <Tabs items={tabItems} value={tab} onChange={setTab} aria-label="Underline tabs" />
                <Tabs items={tabItems} value={seg} onChange={setSeg} variant="segment" aria-label="Segment tabs" />
            </Section>

            <Section title="Toast / Tooltip">
                <Row label="Toast">
                    {toastKinds.map((k) => (
                        <Button key={k} variant="outline" fit="fit" onClick={() => setToast(k)}>{k}</Button>
                    ))}
                </Row>
                {toast && (
                    <Toast
                        key={toast}
                        kind={toast}
                        message={`Toast ${toast}`}
                        onClose={() => setToast(null)}
                        onAction={toast === 'undo' ? () => setToast(null) : undefined}
                    />
                )}
                <Row label="Tooltip">
                    {(['top', 'bottom', 'left', 'right'] as const).map((p) => (
                        <Tooltip key={p} text={`Tooltip ${p}`} placement={p}>
                            <Button variant="outline" fit="fit">{p}</Button>
                        </Tooltip>
                    ))}
                    <Tooltip text="With icon" icon={Info}>
                        <Button variant="text" fit="fit">Icon</Button>
                    </Tooltip>
                </Row>
            </Section>

            <Section title="Modal / Sheet / Drawer">
                <Row>
                    {modalVariants.map((v) => (
                        <Button key={v} variant="outline" fit="fit" onClick={() => setModal(v)}>{`Open ${v}`}</Button>
                    ))}
                </Row>
                <Modal open={modal !== null} onClose={() => setModal(null)} title="Demo" variant={modal ?? 'sheet'}>
                    <p className="text-ink">Modal content</p>
                    <Button className="mt-4" onClick={() => setModal(null)}>Close</Button>
                </Modal>
            </Section>

            <Section title="Skeleton">
                <SkeletonGroup className="flex flex-col gap-3">
                    <Skeleton variant="image" className="h-32 w-full" />
                    <div className="flex items-center gap-3">
                        <Skeleton variant="circle" className="size-10" />
                        <Skeleton className="h-4 w-40" />
                    </div>
                    <Skeleton className="h-4 w-full" />
                </SkeletonGroup>
            </Section>

            <Section title="EmptyState / SectionHeader / ProgressBar / Alert">
                <EmptyState icon={Inbox} title="Nothing here yet" text="Add your first route" action={<Button fit="fit">Add</Button>} />
                <SectionHeader title="Popular routes" subtitle="This week" onAll={() => undefined} />
                <ProgressBar value={40} aria-label="Progress 40" />
                <ProgressBar value={70} thick aria-label="Rank progress 70" />
                <Alert title="Alert title" text="Alert description text" />
            </Section>
        </>
    )
}
