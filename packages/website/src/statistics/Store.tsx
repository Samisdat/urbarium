import { styled } from '@linaria/react';
import { useState } from 'react';

import { count } from '../economy/amounts.ts';
import { Choice, Option } from '../economy/sheet.tsx';
import { Lead, Note } from './band.ts';
import { Figure } from './Figure.tsx';
import { goodsOf, quantity } from './goods.ts';

import type { Tally } from './tally.ts';

/** An arcade like the halls in the embroidery, one arch for each good. */
const Arcade = styled.ul`
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(104px, 1fr));
    gap: 1rem 0;
    margin: 1rem 0;
    padding: 0;
    list-style: none;

    li {
        text-align: center;
    }

    li > div {
        display: flex;
        align-items: flex-end;
        justify-content: center;
        box-sizing: border-box;
        height: 128px;
        padding-bottom: 2px;
        border: 5px solid var(--yarn-ochre);
        border-bottom: 7px solid var(--yarn-madder);
        border-radius: 60px 60px 0 0;
        outline: 1.5px solid var(--yarn-iron-gall);
        background: var(--surface-card);
    }

    li[data-missing='true'] > div {
        border-style: dotted;
        outline-style: dotted;
        background: none;
    }

    li[data-missing='true'] svg {
        opacity: 0.45;
        filter: grayscale(1);
    }

    svg {
        max-width: 100%;
    }

    strong {
        display: block;
        margin-top: 0.35rem;
        font-size: 1.35rem;
        line-height: 1.1;
    }

    li[data-missing='true'] strong {
        font-size: 1.1rem;
        font-weight: 400;
        line-height: 1.35;
    }
`;

/** What a village has in its stables and barns, and what nobody has counted yet. */
export function Store({ tally }: { tally: Tally }) {
    const [isShared, setShared] = useState(false);
    const { people, herd, souls, isPartly } = tally;
    const beasts = herd.pferd + herd.rind + herd.schwein + herd.schaf;
    return (
        <>
            <Lead>
                <strong>{count(beasts)}</strong> große Tiere auf {count(people)} Menschen
            </Lead>
            <Choice aria-label="Zählen">
                <Option
                    isOn={!isShared}
                    onClick={() => setShared(false)}
                >
                    zusammen
                </Option>
                <Option
                    isOn={isShared}
                    onClick={() => setShared(true)}
                >
                    je 10 Menschen
                </Option>
            </Choice>
            <Arcade>
                {goodsOf(tally).map(good => {
                    // Hens are only counted where somebody has drawn them.
                    const per = good.stamp === 'gezeichnet' ? souls.length : people;
                    return (
                        <li
                            key={good.name}
                            data-missing={good.amount === undefined}
                        >
                            <div>
                                <Figure
                                    name={good.picture}
                                    scale={good.scale}
                                />
                            </div>
                            <strong>{quantity(good, isShared ? per : undefined)}</strong>
                            {good.name}
                        </li>
                    );
                })}
            </Arcade>
            <Note>
                Korn ist eine mittlere Ernte, bevor Saat, Zehnt und Abgaben weggehen. Die großen Tiere sind angenommen.
                {souls.length > 0 &&
                    ` Hühner, Gänse, Bienen, Obst und Gärten sind im Luftbild gezählt${isPartly ? ', also nur in Düssel und Schöller' : ''}.`}{' '}
                Gepunktete Bögen sind noch nicht gerechnet.
            </Note>
        </>
    );
}
