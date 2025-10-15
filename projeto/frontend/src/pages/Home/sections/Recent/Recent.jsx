import PostRecent from "./PostRecent/PostRecent.jsx"

function Recent(){
    return(
        <section className="container mx-auto px-6 mt-28">
            <h2 className="text-[#2E3137] text-2xl md:text-[32px] font-semibold mb-10 md:mb-16">Atividades Recentes</h2>

            <PostRecent/>
        </section>
    )
}

export default Recent