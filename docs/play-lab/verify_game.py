"""Check a game's evidence against a freshly fetched Play Lab documentation branch."""
import argparse
from pathlib import Path
import re
import subprocess
import sys

BRANCH = 'docs/jobus-play-lab'
LAB = 'docs/play-lab/'
LOG = LAB + 'LEARNING_LOG.md'
GUIDE = LAB + 'GAME_DESIGN_BLUEPRINT.md'
SOURCES = ['AGENTS.md', 'HANDOVER.md', LAB + 'NEW_GAME_START.md', GUIDE,
           'holiday48-ops/REUSE.md', 'holiday48-ops/TESTS.md', LOG]


def require(ok, message):
    if not ok:
        raise ValueError(message)


def git(*args):
    return subprocess.check_output(['git', *args], encoding='utf-8', timeout=60).strip()


def fresh_head():
    remote = git('remote', 'get-url', 'origin').removesuffix('.git')
    require(remote in ('https://github.com/giyin2005/jobus-quiz',
                       'git@github.com:giyin2005/jobus-quiz'), 'origin 不符')
    ref = 'refs/heads/' + BRANCH
    git('fetch', '--no-tags', 'origin', ref)
    head = git('rev-parse', 'FETCH_HEAD')
    require(git('ls-remote', 'origin', ref).split('\t')[0] == head, '遠端版本變動，請重讀')
    return head


def fields(text, names):
    result = {}
    for name in names.split():
        rows = re.findall(r'^- ' + name + r'：([^\n]*)$', text, re.M)
        require(len(rows) == 1, name + ' 缺少或重複')
        value = rows[0].strip()
        require(value and value.upper() not in ('TODO', 'TBD', '未測', '待補', 'BLOCKED', 'FAIL'),
                name + ' 未完成')
        result[name] = value
    return result


def verify(stage, folder, head):
    source = {p: git('show', head + ':' + p) for p in SOURCES}
    require(all(source.values()), '必讀文件空白')
    title = source[GUIDE].splitlines()[0]
    version = title.split()[-1]
    require(version == 'V1.3' and '母藍圖 V1.0' in source[GUIDE] and
            re.findall(r'^## (\d+)｜', source[GUIDE], re.M) ==
            [f'{i:02}' for i in range(1, 19)], '指引版本或章節異動，請核對新版規則')
    brief = fields((folder/'BRIEF.md').read_text(encoding='utf-8'),
                   '代號 作品版本 企劃與基準 母藍圖 指導藍圖 文件提交 已讀 復盤 痛點 採用準則 不適用理由 '
                   '策略一 策略二 首個操作 重玩或分享 資料計畫 測試計畫 學習編號')
    require(brief['母藍圖'] == 'V1.0' and brief['指導藍圖'] == version, '版本不符')
    require(brief['策略一'] != brief['策略二'], '策略重複')
    require(all(Path(p).name in brief['已讀'] for p in SOURCES), '已讀清單不完整')
    base = brief['文件提交']
    require(re.fullmatch('[0-9a-f]{40}', base), '需要完整文件提交')
    key = brief['學習編號']
    require(re.fullmatch('[A-Za-z0-9_-]+', key), '學習編號格式')
    heading = '^### ' + key + r'[ \t]*$'
    if stage == 'published':
        git('merge-base', '--is-ancestor', base, head)
        require(not git('diff', '--name-only', base, head, '--', *SOURCES[:-1]), '必讀文件已更新')
        old = git('show', base + ':' + LOG)
        require(source[LOG].startswith(old + '\n'), '遠端未追加紀錄')
    else:
        require(base == head, '文件提交過期，重讀後更新 BRIEF')
        old = source[LOG]
    require(not re.search(heading, old, re.M), '學習編號已使用')
    if stage == 'start':
        return
    for file in ['SPEC.md', 'CHANGELOG.md', 'REUSE.md']:
        require((folder/file).read_text(encoding='utf-8').strip().strip('# ') not in
                ('', 'TODO', '待補', file[:-3]), file + ' 無交付內容')
    tests = fields((folder/'TESTS.md').read_text(encoding='utf-8'), '採用證據 回歸結果 回歸證據')
    require(tests['回歸結果'] == 'PASS', '回歸未通過')
    log = Path(LOG).read_text(encoding='utf-8').strip()
    require(log.startswith(old + '\n'), '學習紀錄只能追加')
    parts = re.split(heading, log, flags=re.M)
    require(len(parts) == 2, '欠缺或重複學習紀錄')
    entry = re.split(r'^#{1,3} ', parts[1], flags=re.M)[0]
    data = fields(entry, '來源 版本 假設 改動 證據 分母 限制 決策 下一步 狀態')
    require(brief['代號'] in data['來源'] and data['版本'] == brief['作品版本'], '作品不符')
    require(data['狀態'] in '候選 試驗 驗證 採用 淘汰'.split(), '狀態不符')
    if stage == 'published':
        require(log == source[LOG], '回寫與遠端不符')


if __name__ == '__main__':
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('stage', choices=['start', 'finish', 'published'])
    parser.add_argument('folder', type=Path)
    args = parser.parse_args()
    try:
        sha = fresh_head()
        verify(args.stage, args.folder, sha)
    except (ValueError, OSError, subprocess.SubprocessError) as error:
        sys.exit('BLOCKED ' + str(error))
    print('PASS', args.stage, sha, '文件檢核，證據仍須人工核實')
