import { createTexts } from '@sb1/indeks-locale';
import { useLocale } from '@sb1/indeks-locale/react';
import { cn } from '../../../cn';
import {
    type AnchorHTMLAttributes,
    type ComponentPropsWithoutRef,
    type ElementType,
    type FC,
    forwardRef,
    useCallback,
    useRef,
    type HTMLAttributes,
    type JSX,
    type ReactNode,
    type RefAttributes,
} from 'react';
import { Icon } from '../../icons';

const TEXTS = createTexts({
    external: { nb: '(åpnes i ny fane)', nn: '(opnast i ny fane)', en: '(opens in a new tab)' },
});

type CardTitleElement = 'h2' | 'h3' | 'h4' | 'h5' | 'h6' | 'span';

interface CardBaseProps extends Omit<HTMLAttributes<HTMLDivElement>, 'title' | 'children'> {
    /** Navigasjonsmål. Hele kortet blir klikkbart, men det finnes bare én lenke (tittelen). */
    href: string;
    /** Tittelen — er også lenketeksten, og dermed det skjermlesere leser som lenkenavn. */
    title: ReactNode;
    /** Overskriftsnivå for tittelen. Velg nivå som passer i dokumentstrukturen. @default "h3" */
    titleAs?: CardTitleElement;
    subtitle?: ReactNode;
    /** Ekstra attributter til `<a>`-elementet (f.eks. `onClick`, `data-*`). */
    linkProps?: Omit<AnchorHTMLAttributes<HTMLAnchorElement>, 'href' | 'className' | 'target' | 'rel'>;
    /**
     * Router-lenke i stedet for `<a>`, f.eks. `Link` fra Next eller React Router.
     * Props som `to` sendes via `linkProps`. Kan ikke kombineres med `external`.
     */
    linkAs?: ElementType;
}

interface CardInternalProps {
    /** Åpner lenken i ny fane og viser `open_in_new`-ikonet. */
    external?: false;
    externalLabel?: never;
}

interface CardExternalProps {
    external: true;
    /** Overstyrer den skjulte teksten som legges til lenkenavnet. @default «(åpnes i ny fane)» på språket fra `lang` */
    externalLabel?: string;
    linkAs?: never;
}

type CardNavigationProps = CardInternalProps | CardExternalProps;

export type CardSmallProps = CardBaseProps &
    CardNavigationProps & {
        /** @default "small" */
        variant?: 'small';
        /** `dashed` gir en stiplet, gjennomsiktig flate i hvile. @default "default" */
        appearance?: 'default' | 'dashed';
        /** Ikon eller illustrasjon foran tittelen. Dekorativt — sett `aria-hidden` på innholdet. */
        leading?: ReactNode;
        /** @default "icon" */
        leadingType?: 'icon' | 'icon-background' | 'illustration';
        media?: never;
        mediaType?: never;
        description?: never;
        tag?: never;
    };

export type CardLargeProps = CardBaseProps &
    CardNavigationProps & {
        variant: 'large-vertical' | 'large-horizontal';
        appearance?: never;
        leading?: never;
        leadingType?: never;
        /** Bilde eller illustrasjon. Bilder trenger `alt` (tom `alt=""` hvis rent dekorativt). */
        media?: ReactNode;
        /** `image` fyller flaten (cover), `illustration` sentreres (contain). @default "image" */
        mediaType?: 'image' | 'illustration';
        description?: ReactNode;
        /** Én eller flere `<Tag>`. */
        tag?: ReactNode;
    };

export type CardProps = CardSmallProps | CardLargeProps;

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;

type CardLinkAsLinkProps<As extends ElementType> = Omit<
    ComponentPropsWithoutRef<As>,
    'className' | 'children' | 'href'
>;

/** Card med router-lenke. `href` er valgfri, fordi f.eks. React Router bruker `to`. */
export type CardLinkAsProps<As extends ElementType> = DistributiveOmit<
    CardProps,
    'href' | 'linkProps' | 'linkAs' | 'external' | 'externalLabel'
> & {
    linkAs: As;
    href?: string;
    external?: never;
    externalLabel?: never;
} & CardLinkAsLinkPropsProp<As>;

// Påkrevd bare når lenken har påkrevde props, som `to` i React Router. Next sin Link klarer seg med `href`.
type CardLinkAsLinkPropsProp<As extends ElementType> =
    Partial<CardLinkAsLinkProps<As>> extends CardLinkAsLinkProps<As>
        ? { linkProps?: CardLinkAsLinkProps<As> }
        : { linkProps: CardLinkAsLinkProps<As> };

interface CardComponent {
    (props: CardProps & RefAttributes<HTMLDivElement>): ReturnType<FC>;
    <As extends ElementType>(props: CardLinkAsProps<As> & RefAttributes<HTMLDivElement>): ReturnType<FC>;
    displayName?: string;
}

/**
 * Card presenterer innhold og navigasjon i én klikkbar flate. Kortet er en
 * `<div>` med én ekte lenke i tittelen; CSS strekker lenkens klikkflate over
 * hele kortet (stretched link), så det finnes bare ett interaktivt mål.
 */
export const Card: CardComponent = forwardRef<HTMLDivElement, CardProps | CardLinkAsProps<ElementType>>(
    function Card(props, ref): JSX.Element {
        const {
            variant = 'small',
            appearance,
            href,
            title,
            titleAs: TitleTag = 'h3',
            subtitle,
            leading,
            leadingType = 'icon',
            media,
            mediaType = 'image',
            description,
            tag,
            external,
            externalLabel,
            linkProps,
            linkAs,
            className,
            ...rest
        } = props;

        const cardRef = useRef<HTMLDivElement>(null);
        const setRef = useCallback(
            (node: HTMLDivElement | null) => {
                cardRef.current = node;
                if (typeof ref === 'function') ref(node);
                else if (ref) ref.current = node;
            },
            [ref]
        );
        const texts = TEXTS(useLocale(cardRef));

        const isSmall = variant === 'small';
        const Link = (linkAs ?? 'a') as ElementType;

        return (
            <div
                ref={setRef}
                className={cn('ix-card', className)}
                data-variant={variant}
                data-appearance={isSmall && appearance === 'dashed' ? 'dashed' : undefined}
                {...rest}
            >
                {isSmall && leading && (
                    <span className="ix-card__leading" data-type={leadingType}>
                        {leading}
                    </span>
                )}
                {!isSmall && media && (
                    <div className="ix-card__media" data-type={mediaType}>
                        {media}
                    </div>
                )}
                <div className="ix-card__content">
                    <div className="ix-card__heading">
                        <TitleTag className="ix-card__title">
                            <Link
                                {...linkProps}
                                className="ix-card__link"
                                href={href}
                                target={external ? '_blank' : undefined}
                                rel={external ? 'noopener noreferrer' : undefined}
                            >
                                {title}
                                {external && (
                                    <>
                                        {' '}
                                        <span className="ix-sr-only">{externalLabel ?? texts.external}</span>
                                    </>
                                )}
                            </Link>
                        </TitleTag>
                        <Icon
                            name={external ? 'open_in_new' : 'arrow_forward'}
                            className="ix-card__nav-icon"
                            aria-hidden
                        />
                    </div>
                    {subtitle && <p className="ix-card__subtitle">{subtitle}</p>}
                    {!isSmall && description && <p className="ix-card__description">{description}</p>}
                    {!isSmall && tag && <div className="ix-card__tags">{tag}</div>}
                </div>
            </div>
        );
    }
);

Card.displayName = 'Card';
