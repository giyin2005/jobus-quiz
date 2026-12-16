-- Includes zero counts. Percentages are within first choices, endings or votes.
with labels(code,label) as (values
  ('first.bed','睡到自然醒'),
  ('first.phone','滑手機'),
  ('first.tv','追劇'),
  ('first.coffee','泡咖啡廳'),
  ('first.clean','打掃家裡'),
  ('first.party','跨年聚餐'),
  ('first.message','回工作訊息'),
  ('first.study','學新技能'),
  ('first.chill','放空'),
  ('first.plan','寫新年目標'),
  ('first.pet','陪伴毛孩'),
  ('first.trip','出門小旅行'),
  ('finish.chill','行程失蹤人口'),
  ('finish.message','帶薪群組管理員'),
  ('finish.phone','拇指馬拉松選手'),
  ('finish.tv','片尾曲跳過大師'),
  ('finish.pet','貓咪御用家具'),
  ('finish.bed','棉被常駐居民'),
  ('finish.study','明日的技能富翁'),
  ('finish.trip','野生假日探險家'),
  ('finish.clean','生活總導演'),
  ('finish.party','快樂充電站'),
  ('finish.coffee','假日混搭玩家'),
  ('vote.fun','好玩！'),
  ('vote.ok','還可以'),
  ('vote.lost','有點困惑')
), totals as (
  select split_part(l.code,'.',1) as category,l.code,l.label,coalesce(sum(d.events),0) as n
  from labels l left join h48_private.friends_daily d using(code)
  group by l.code,l.label
)
select case category when 'first' then '首卡' when 'finish' then '結局' else '回饋' end as "類別",
       code, label as "項目", n as "次數",
       round(100*n/nullif(sum(n) over(partition by category),0),1) as "類內佔比％"
from totals order by category,n desc,code;
