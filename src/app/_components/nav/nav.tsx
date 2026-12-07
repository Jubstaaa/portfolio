'use client'

import { usePathname } from 'next/navigation'
import { useCallback, useState } from 'react'

import { Button } from '@/components/ui/button'
import {
    Dialog,
    DialogClose,
    DialogContent,
    DialogTitle,
    DialogTrigger,
} from '@/components/ui/dialog'
import { site } from '@/features/content/content'
import { SearchDialog } from '@/features/search/search-dialog'

import { Logo } from './logo'
import { NavItem } from './nav-item'
import { ThemeToggle } from './theme-toggle'

export function Nav() {
    const pathname = usePathname()
    const [openOn, setOpenOn] = useState<null | string>(null)
    const open = openOn === pathname

    const onOpenChange = useCallback(
        (next: boolean) => {
            setOpenOn(next ? pathname : null)
        },
        [pathname]
    )
    const closeMenu = useCallback(() => {
        setOpenOn(null)
    }, [])

    return (
        <header className="hairline sticky top-0 z-40 border-b backdrop-blur">
            <div className="bg-background/80 absolute inset-0 -z-10" />
            <div className="container-default flex h-14 items-center justify-between">
                <Logo />

                <nav
                    aria-label="Primary"
                    className="hidden items-center gap-6 md:flex">
                    <ul className="flex items-center gap-5 text-sm">
                        {site.nav.map(item => (
                            <NavItem
                                href={item.href}
                                key={item.href}
                                label={item.label}
                                pathname={pathname}
                                variant="desktop"
                            />
                        ))}
                    </ul>
                    <SearchDialog />
                    <ThemeToggle />
                </nav>

                <div className="flex items-center gap-3 md:hidden">
                    <SearchDialog />
                    <ThemeToggle />
                    <Dialog onOpenChange={onOpenChange} open={open}>
                        <DialogTrigger asChild>
                            <Button
                                aria-label="Open menu"
                                className="transition-token gap-1"
                                variant="ghost">
                                <span
                                    aria-hidden
                                    className="text-accent select-none">
                                    ❯
                                </span>
                                menu
                            </Button>
                        </DialogTrigger>
                        <MobileMenu
                            onNavigate={closeMenu}
                            pathname={pathname}
                        />
                    </Dialog>
                </div>
            </div>
        </header>
    )
}

function MobileMenu({
    onNavigate,
    pathname,
}: {
    onNavigate: () => void
    pathname: string
}) {
    return (
        <DialogContent
            aria-describedby={undefined}
            className="bg-background text-foreground data-closed:zoom-out-100 data-open:zoom-in-100 top-0 left-0 block size-full max-w-none translate-x-0 translate-y-0 gap-0 rounded-none p-0 text-base ring-0 sm:max-w-none"
            showCloseButton={false}>
            <DialogTitle className="sr-only">Menu</DialogTitle>

            <div className="container-default flex h-14 items-center justify-between border-b">
                <Logo />
                <DialogClose asChild>
                    <Button
                        aria-label="Close menu"
                        className="transition-token gap-0"
                        variant="ghost">
                        <span
                            aria-hidden
                            className="text-accent mr-1 select-none">
                            ❯
                        </span>
                        close
                    </Button>
                </DialogClose>
            </div>
            <nav
                aria-label="Primary mobile"
                className="container-default py-10">
                <ul className="flex flex-col gap-5 text-lg">
                    {site.nav.map(item => (
                        <NavItem
                            href={item.href}
                            key={item.href}
                            label={item.label}
                            onNavigate={onNavigate}
                            pathname={pathname}
                            variant="mobile"
                        />
                    ))}
                </ul>
            </nav>
        </DialogContent>
    )
}
