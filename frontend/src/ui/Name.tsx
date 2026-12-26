import { LONG_NAME } from '../report/brief.ts'

/** Uma pergunta inteira usada como nome quebra em linhas, para os números da tabela ficarem à vista. */
export const Name = ({ text }: { text: string }) => (text.length > LONG_NAME ? <span className="name" title={text}>{text}</span> : <>{text}</>)
