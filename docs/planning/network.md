# Сеть PERT

Числа на дугах — рабочие дни. Пунктиром показаны связи нулевой длительности.
`A` и `Z` обозначают начало и конец. Выделена критическая цепочка одного из длиннейших путей.

```mermaid
flowchart LR
    S((Старт))
    T((Финиш))
    S -.-> F1A
    F1A -.-> W01A
    W01A -- 4 --> W01Z
    W01Z -.-> F1Z
    W02Z -.-> F1Z
    F1A -.-> W02A
    W01Z -.-> W02A
    W02A -- 3 --> W02Z
    S -- 10 --> F2A
    F1Z -.-> F2A
    F2A -.-> W03A
    W02Z -.-> W03A
    W03A -- 4 --> W03Z
    W03Z -.-> F2Z
    W04Z -.-> F2Z
    W05Z -.-> F2Z
    W06Z -.-> F2Z
    F2A -.-> W04A
    W03Z -.-> W04A
    W04A -- 4 --> W04Z
    F2A -.-> W05A
    W02Z -.-> W05A
    W05A -- 4 --> W05Z
    F2A -.-> W06A
    W05Z -.-> W06A
    W06A -- 5 --> W06Z
    S -- 20 --> F3A
    F2Z -.-> F3A
    F3A -.-> W07A
    W06Z -.-> W07A
    W07A -- 2 --> W07Z
    W07Z -.-> F3Z
    W08Z -.-> F3Z
    W09Z -.-> F3Z
    W10Z -.-> F3Z
    F3A -.-> W08A
    W07Z -.-> W08A
    W08A -- 4 --> W08Z
    F3A -.-> W09A
    W08Z -.-> W09A
    W09A -- 3 --> W09Z
    F3A -.-> W10A
    W05Z -.-> W10A
    W10A -- 5 --> W10Z
    S -- 30 --> F4A
    F3Z -.-> F4A
    F4A -.-> W11A
    W07Z -.-> W11A
    W11A -- 4 --> W11Z
    W11Z -.-> F4Z
    W12Z -.-> F4Z
    W13Z -.-> F4Z
    W14Z -.-> F4Z
    F4A -.-> W12A
    W06Z -.-> W12A
    W12A -- 3 --> W12Z
    F4A -.-> W13A
    W12Z -.-> W13A
    W13A -- 5 --> W13Z
    F4A -.-> W14A
    W12Z -.-> W14A
    W14A -- 3 --> W14Z
    S -- 40 --> F5A
    F4Z -.-> F5A
    F5A -.-> W15A
    W11Z -.-> W15A
    W15A -- 5 --> W15Z
    W15Z -.-> F5Z
    W16Z -.-> F5Z
    W17Z -.-> F5Z
    F5A -.-> W16A
    W11Z -.-> W16A
    W16A -- 5 --> W16Z
    F5A -.-> W17A
    W15Z -.-> W17A
    W16Z -.-> W17A
    W17A -- 3 --> W17Z
    S -- 50 --> F6A
    F5Z -.-> F6A
    F6A -.-> W18A
    W16Z -.-> W18A
    W18A -- 6 --> W18Z
    W18Z -.-> F6Z
    W19Z -.-> F6Z
    W20Z -.-> F6Z
    F6A -.-> W19A
    W16Z -.-> W19A
    W19A -- 5 --> W19Z
    F6A -.-> W20A
    W18Z -.-> W20A
    W20A -- 3 --> W20Z
    S -- 60 --> F7A
    F6Z -.-> F7A
    F7A -.-> W21A
    W18Z -.-> W21A
    W21A -- 6 --> W21Z
    W21Z -.-> F7Z
    W22Z -.-> F7Z
    F7A -.-> W22A
    W20Z -.-> W22A
    W22A -- 5 --> W22Z
    S -- 70 --> F8A
    F7Z -.-> F8A
    F8A -.-> W23A
    W22Z -.-> W23A
    W23A -- 6 --> W23Z
    W23Z -.-> F8Z
    W24Z -.-> F8Z
    F8A -.-> W24A
    W21Z -.-> W24A
    W23Z -.-> W24A
    W24A -- 3 --> W24Z
    F8Z -.-> T
    linkStyle 101 stroke:#b42318,stroke-width:3px
    linkStyle 103 stroke:#b42318,stroke-width:3px
    linkStyle 105 stroke:#b42318,stroke-width:3px
    linkStyle 107 stroke:#b42318,stroke-width:3px
    linkStyle 110 stroke:#b42318,stroke-width:3px
    linkStyle 111 stroke:#b42318,stroke-width:3px
    linkStyle 112 stroke:#b42318,stroke-width:3px
```
