import LogoIcon from '../../assets/img/SkillXchange_Logo_klein.png'

export default function BrandIcon({ className = 'h-8 w-8' }) {
  return <img src={LogoIcon} alt="" className={`${className} object-contain`} />
}
