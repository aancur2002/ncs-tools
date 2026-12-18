import { useEffect, useState } from 'react'
import { Divider } from 'antd'
import { GlobeIcon } from 'lucide-react'
import { useTranslation } from 'react-i18next'

import icon from '@/assets/ncs-tools.png'
import { getPlatform } from '@/services'

export const About = () => {
  const { t } = useTranslation()
  const platform = getPlatform()

  const [version, setVersion] = useState('')

  const communities = [
    {
      name: 'Website',
      icon: <GlobeIcon size={24} />,
      url: 'https://nextcore.com.np/ncs-tools'
    }
  ]

  useEffect(() => {
    platform.getVersion().then((ver) => setVersion(ver))
  }, [platform])

  function open(url: string): void {
    platform.openExternal(url)
  }

  return (
    <>
      <div className="text-base font-bold">{t('settings.about.title')}</div>
      <Divider />

      <div className="pb-5 text-neutral-400">{t('settings.about.version')}</div>
      <div className="flex items-center space-x-5 pt-1 select-none">
        <img src={icon} className="pointer-events-none h-[64px] w-[64px]" alt="USB NCS Tools" />

        <div className="flex flex-col space-y-1">
          <span className="text-settings-active-foreground text-sm font-bold">USB NCS Tools</span>
          <span className="text-settings-foreground text-sm">{version}</span>
        </div>
      </div>
      <Divider />

      <div className="pb-5 text-neutral-400">{t('settings.about.community')}</div>
      <div className="my-3 flex space-x-5">
        {communities.map((community) => (
          <div
            key={community.name}
            className="flex h-20 w-20 cursor-pointer flex-col items-center justify-center space-y-2 rounded-lg text-neutral-300 outline outline-1 outline-neutral-700 hover:bg-neutral-800 hover:text-white focus:bg-neutral-800"
            onClick={() => open(community.url)}
          >
            {community.icon}
            <span className="text-xs">{community.name}</span>
          </div>
        ))}
      </div>
    </>
  )
}
